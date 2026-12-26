import type { BudgetConfig, TargetProfile } from '../types/cmu';
import { calculateBudget } from './cmuKnowledge';

export interface WorkspaceFile {
  id: string;
  path: string;
  language: string;
  description: string;
  content: string;
}

export function generateWorkspaceFiles(
  config: BudgetConfig,
  profile: TargetProfile = 'linux30_musl',
): WorkspaceFile[] {
  const budget = calculateBudget(config);

  if (profile === 'linux30_musl') {
    return [
      {
        id: 'musl-cargo-toml',
        path: 'Cargo.toml',
        language: 'toml',
        description: 'Gói userspace Rust chạy trên Linux 3.0.35 gốc (CMU150 59.00.545)',
        content: `[package]
name = "cmu150-shell-musl"
version = "0.1.0"
edition = "2021"
license = "MIT OR Apache-2.0"

[dependencies]
# Software renderer tránh lệ thuộc driver GPU Vivante và DRM/KMS mới
slint = { version = "1.19", default-features = false, features = [
    "compat-1-18",
    "renderer-software",
] }
# Dùng giao tiếp framebuffer /dev/fb0 và serial V850 thuần Linux 3.0.35
libc = "0.2"
memmap2 = "0.9"
serialport = { version = "4.6", default-features = false }

[profile.release]
opt-level = "s"
lto = true
codegen-units = 1
strip = "symbols"
panic = "abort"`,
      },
      {
        id: 'musl-cargo-config',
        path: '.cargo/config.toml',
        language: 'toml',
        description: 'Biên dịch tĩnh musl ARMv7 để không xung đột glibc cũ trên Linux 3.0.35',
        content: `[build]
target = "armv7-unknown-linux-musleabihf"

[target.armv7-unknown-linux-musleabihf]
# Đảm bảo đã cài toolchain armv7-linux-musleabihf-cross
linker = "arm-linux-musleabihf-gcc"
rustflags = [
    "-C", "target-cpu=cortex-a9",
    "-C", "target-feature=+crt-static",
    "-C", "link-arg=-static",
]

[env]
CMU_DISPLAY_WIDTH = "800"
CMU_DISPLAY_HEIGHT = "480"
CMU_FB_DEVICE = "/dev/fb0"
CMU_MAP_CACHE_MB = "${config.mapCacheMb}"
CMU_DOUBLE_BUFFER = "${config.doubleBuffer ? '1' : '0'}"`,
      },
      {
        id: 'musl-main-rs',
        path: 'src/main.rs',
        language: 'rust',
        description: 'Xuất pixel 800×480 trực tiếp qua /dev/fb0 bằng Slint software renderer',
        content: `use memmap2::MmapMut;
use slint::platform::software_renderer::MinimalSoftwareWindow;
use std::fs::OpenOptions;
use std::time::Duration;

const WIDTH: usize = 800;
const HEIGHT: usize = 480;
const FB_PATH: &str = "/dev/fb0";

fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Mở trực tiếp framebuffer cũ của kernel Linux 3.0.35
    let fb_file = OpenOptions::new().read(true).write(true).open(FB_PATH)?;
    let mut fb_map = unsafe { MmapMut::map_mut(&fb_file)? };

    let window = MinimalSoftwareWindow::new(
        slint::platform::software_renderer::RepaintBufferType::ReusedBuffer,
    );
    window.set_size(slint::PhysicalSize::new(WIDTH as u32, HEIGHT as u32));

    // Lưu ý: Trên xe thật cần tạm dừng tiến trình Opera/JCI trước khi giữ /dev/fb0
    // và khởi tạo luồng đọc núm xoay HMI / số lùi R từ V850 UART.
    loop {
        slint::platform::update_timers_and_animations();
        window.draw_if_needed(|renderer| {
            let mut line_buf = [slint::platform::software_renderer::Rgb565Pixel(0); WIDTH];
            renderer.render_by_line(&mut line_buf, |line, range, pixels| {
                let row_offset = line * WIDTH * 2;
                for (i, px) in pixels.iter().enumerate() {
                    let idx = row_offset + (range.start + i) * 2;
                    if idx + 1 < fb_map.len() {
                        let bytes = px.0.to_le_bytes();
                        fb_map[idx] = bytes[0];
                        fb_map[idx + 1] = bytes[1];
                    }
                }
            });
        });
        std::thread::sleep(Duration::from_millis(16));
    }
}`,
      },
      {
        id: 'musl-build-sh',
        path: 'scripts/build-and-stage.sh',
        language: 'bash',
        description: 'Kiểm tra binary tĩnh và chép thử an toàn qua SSH vào thư mục tạm',
        content: `#!/usr/bin/env bash
set -euo pipefail

# 1. Biên dịch bản release tĩnh ARMv7 musl
cargo build --release --target armv7-unknown-linux-musleabihf

BIN="target/armv7-unknown-linux-musleabihf/release/cmu150-shell-musl"

# 2. Xác nhận binary là ELF ARM 32-bit statically linked
file "$BIN"
ls -lh "$BIN"

# 3. Chép thử vào phân vùng dữ liệu tạm (KHÔNG ghi đè rootfs gốc khi chưa backup)
# Thay CMU_IP bằng địa chỉ IP sau khi đã bật SSH qua cổng UART 3.3V
CMU_IP="\${CMU_IP:-192.168.1.50}"
echo "San sang nap thu qua SSH: scp $BIN root@$CMU_IP:/tmp/cmu150-shell-musl"`,
      },
      {
        id: 'musl-compat-notes',
        path: 'COMPATIBILITY.md',
        language: 'markdown',
        description: 'Checklist tương thích thực tế với kernel Linux 3.0.35 trên OS 59.00.545',
        content: `# Lưu ý tương thích Linux 3.0.35 (CMU150 OS 59.00.545 4A N)

- **Lý do dùng musl tĩnh**: Rootfs gốc dùng glibc thế hệ cũ; binary biên dịch bằng glibc mới sẽ báo lỗi \`GLIBC_2.xx not found\`.
- **Tránh DRM/KMS hiện đại**: Kernel 3.0.35 thiếu nhiều API atomic DRM/KMS mới mà backend mặc định của Slint yêu cầu. Dùng \`MinimalSoftwareWindow\` + \`/dev/fb0\` ổn định hơn.
- **Kiểm soát syscall**: Thư viện Rust mới đôi khi gọi \`getrandom\` hoặc \`statx\` (chỉ có từ Linux 3.17 / 4.11). Khi kiểm thử cần xác nhận không crash với lỗi \`ENOSYS\`.
- **An toàn trước khi sửa**: Luôn giữ bản chạy thử ở \`/tmp\` hoặc USB, không ghi đè trực tiếp phân vùng hệ thống \`relfs\` trước khi sao lưu đầy đủ.`,
      },
    ];
  }

  const rendererFeature =
    config.renderer === 'software_dirty_rect'
      ? 'renderer-software'
      : 'renderer-femtovg';

  const slintBackend =
    config.renderer === 'software_dirty_rect'
      ? 'backend-linuxkms-noseat'
      : 'backend-linuxkms';

  return [
    {
      id: 'cargo-toml',
      path: 'Cargo.toml',
      language: 'toml',
      description: 'Cấu hình Cargo Workspace cho toàn bộ 4 tầng Rust',
      content: `[workspace]
resolver = "2"
members = [
    "crates/cmu-boot",
    "crates/cmu-kernel",
    "crates/cmu-services",
    "crates/cmu-ui",
]

[workspace.package]
edition = "2021"
version = "0.1.0"
license = "MIT OR Apache-2.0"

[workspace.dependencies]
heapless = "0.8"
bitflags = "2.6"
slint = { version = "1.19", default-features = false, features = ["compat-1-18", "${slintBackend}", "${rendererFeature}"] }

[profile.release]
opt-level = "s"
lto = true
codegen-units = 1
panic = "abort"
strip = "symbols"`,
    },
    {
      id: 'cargo-config',
      path: '.cargo/config.toml',
      language: 'toml',
      description: 'Cấu hình biên dịch chéo cho ARMv7-A Cortex-A9 (i.MX6 Dual)',
      content: `[build]
target = "armv7a-none-eabihf"

[target.armv7a-none-eabihf]
rustflags = [
    "-C", "target-cpu=cortex-a9",
    "-C", "link-arg=-Tmemory.x",
    "-C", "relocation-model=static",
]

[env]
CMU_DISPLAY_WIDTH = "800"
CMU_DISPLAY_HEIGHT = "480"
CMU_DOUBLE_BUFFER = "${config.doubleBuffer ? '1' : '0'}"
CMU_MAP_CACHE_MB = "${config.mapCacheMb}"
CMU_PROJECTION_BUF_MB = "${config.projectionBufferMb}"`,
    },
    {
      id: 'memory-x',
      path: 'memory.x',
      language: 'ld',
      description: `Sơ đồ phân vùng DDR3 (khả dụng ~${budget.usableRamMb} MB / 1024 MB)`,
      content: `/* Sơ đồ bộ nhớ minh họa cho NXP i.MX6 Dual (DDR3 gốc tại 0x1000_0000) */
MEMORY
{
    /* Vùng boot & vector ngắt GIC */
    BOOT_RAM (rwx)  : ORIGIN = 0x10000000, LENGTH = 8M
    /* Nhân kernel Rust ARMv7 */
    KERNEL   (rwx)  : ORIGIN = 0x10800000, LENGTH = 40M
    /* Bộ đệm khung hình 800x480 (${config.doubleBuffer ? 'Double buffer' : 'Single buffer'}) */
    FB_DMA   (rw)   : ORIGIN = 0x13000000, LENGTH = ${config.doubleBuffer ? '4M' : '2M'}
    /* Heap userspace Slint, bản đồ ngoại tuyến & bộ đệm AA/CarPlay */
    USERSPACE (rwx) : ORIGIN = 0x13400000, LENGTH = ${Math.max(128, budget.usableRamMb - 56)}M
    /* Vùng carveout phần cứng / GPU / CMA: ${budget.hardwareCarveoutMb}M không cấp phát cho heap */
}`,
    },
    {
      id: 'kernel-main',
      path: 'crates/cmu-kernel/src/main.rs',
      language: 'rust',
      description: 'Điểm vào kernel no_std với cấu hình dịch vụ theo ngân sách RAM',
      content: `#![no_std]
#![no_main]

use core::panic::PanicInfo;

pub const SCREEN_WIDTH: usize = 800;
pub const SCREEN_HEIGHT: usize = 480;
pub const DOUBLE_BUFFER: bool = ${config.doubleBuffer};
pub const SERIAL_DEBUG: bool = ${config.serialDebugLog};
pub const V850_WATCHDOG: bool = ${config.enableV850Watchdog};
pub const WIFI_BT_STACK: bool = ${config.enableWifiBtStack};

#[no_mangle]
pub extern "C" fn kernel_main() -> ! {
    if SERIAL_DEBUG {
        uart_log("cmu-kernel: khoi dong i.MX6 Dual ARMv7");
    }

    init_mmu_and_caches();
    init_ipu_lvds(SCREEN_WIDTH, SCREEN_HEIGHT, DOUBLE_BUFFER);

    if V850_WATCHDOG {
        spawn_v850_can_daemon();
    }

    if WIFI_BT_STACK {
        // Lưu ý: WL18xx cần firmware TI nạp qua SDIO
        init_wl18xx_placeholder();
    }

    loop {
        dispatch_next_task();
    }
}

fn uart_log(_msg: &str) {}
fn init_mmu_and_caches() {}
fn init_ipu_lvds(_w: usize, _h: usize, _double: bool) {}
fn spawn_v850_can_daemon() {}
fn init_wl18xx_placeholder() {}
fn dispatch_next_task() {}

#[panic_handler]
fn panic(_info: &PanicInfo) -> ! {
    loop {}
}`,
    },
    {
      id: 'ui-slint',
      path: 'crates/cmu-ui/ui/main.slint',
      language: 'slint',
      description: 'Khung giao diện Slint 800×480 hỗ trợ ưu tiên Camera lùi & HMI',
      content: `export enum ActiveScreen {
    Home,
    Entertainment,
    Camera,
    Projection,
    Map,
    Vehicle,
    Settings,
}

export component CmuMainWindow inherits Window {
    width: 800px;
    height: 480px;
    title: "CMU150 Rust Shell";
    background: #0B0E14;

    in-out property <ActiveScreen> screen: ActiveScreen.Home;
    in-out property <int> hmi_focus_index: 0;
    in-out property <bool> reverse_gear_active: false;
    in-out property <int> steering_angle_deg: 0;
    in-out property <int> volume: 16;

    callback rotary_step(int);
    callback knob_pressed();
    callback hard_button_back();

    // Ngắt ưu tiên cao nhất khi V850 báo số lùi R
    if reverse_gear_active : Rectangle {
        width: 800px;
        height: 480px;
        background: #000000;
        Text {
            text: "Camera lui · Goc lai: " + steering_angle_deg + " deg";
            color: #F1F5F9;
            font-size: 16px;
        }
    }

    if !reverse_gear_active : Rectangle {
        width: 800px;
        height: 480px;
        Text {
            text: "CMU150 · Slint ${config.renderer === 'software_dirty_rect' ? 'Software (dirty-rect)' : 'GPU Etnaviv'}";
            color: #94A3B8;
            font-size: 14px;
            x: 24px;
            y: 16px;
        }
    }
}`,
    },
  ];
}
