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
        description: 'Gói userspace Rust tĩnh chạy song song trên Linux 3.0.35 (giữ zin OS gốc)',
        content: `[package]
name = "cmu150-shell-musl"
version = "0.1.0"
edition = "2021"
license = "MIT OR Apache-2.0"

[dependencies]
# Software renderer tránh lệ thuộc driver GPU Vivante và DRM/KMS mới
slint = { version = "1.19", default-features = false, features = [
    "compat-1-18",
    "std",
    "renderer-software",
] }
# Framebuffer /dev/fb0 và kiểm tra sự kiện hệ thống trên Linux 3.0.35
libc = "0.2"
memmap2 = "0.9"

[build-dependencies]
slint-build = "1.19"

[profile.release]
opt-level = "s"
lto = true
codegen-units = 1
strip = "symbols"
panic = "abort"`,
      },
      {
        id: 'musl-build-rs',
        path: 'build.rs',
        language: 'rust',
        description: 'Biên dịch ui/main.slint sang mã Rust tĩnh lúc build',
        content: `fn main() {
    slint_build::compile("ui/main.slint").expect("Khong bien dich duoc ui/main.slint");
}`,
      },
      {
        id: 'musl-cargo-config',
        path: '.cargo/config.toml',
        language: 'toml',
        description: 'Cấu hình mục tiêu ARMv7 musl tĩnh (tương thích cargo-zigbuild)',
        content: `[build]
target = "armv7-unknown-linux-musleabihf"

[target.armv7-unknown-linux-musleabihf]
# Nếu dùng cargo-zigbuild, Zig tự cung cấp linker — không cần cài gcc-arm thủ công
rustflags = [
    "-C", "target-cpu=cortex-a9",
    "-C", "target-feature=+crt-static",
]

[env]
CMU_DISPLAY_WIDTH = "800"
CMU_DISPLAY_HEIGHT = "480"
CMU_FB_DEVICE = "/dev/fb0"
CMU_USB_MARKER = "/tmp/mnt/sda1/cmu150-rust.enable"
CMU_MAP_CACHE_MB = "${config.mapCacheMb}"
CMU_DOUBLE_BUFFER = "${config.doubleBuffer ? '1' : '0'}"`,
      },
      {
        id: 'musl-ui-slint',
        path: 'ui/main.slint',
        language: 'slint',
        description: 'Giao diện Slint 800×480 gọn nhẹ với nút quay về Mazda gốc an toàn',
        content: `export component CmuLiteShell inherits Window {
    width: 800px;
    height: 480px;
    background: #0B0E14;

    in-out property <int> active_tab: 0; // 0: Tong quan, 1: Media, 2: Ban do
    in-out property <string> status_note: "Giu nguyen Camera lui & V850 goc";

    callback exit_to_stock();
    callback switch_tab(int);

    VerticalLayout {
        // Thanh trang thai 40px
        Rectangle {
            height: 40px;
            background: #121721;
            HorizontalLayout {
                padding-left: 20px;
                padding-right: 20px;
                alignment: space-between;
                Text {
                    text: "CMU150 Rust Shell (USB)";
                    color: #F1F5F9;
                    font-size: 14px;
                    vertical-alignment: center;
                }
                Text {
                    text: root.status_note;
                    color: #94A3B8;
                    font-size: 12px;
                    vertical-alignment: center;
                }
            }
        }

        // Noi dung chinh 800x380
        Rectangle {
            vertical-stretch: 1;
            VerticalLayout {
                padding: 28px;
                spacing: 16px;
                Text {
                    text: root.active_tab == 0 ? "Thong tin xe & Che do an toan"
                        : root.active_tab == 1 ? "Media & Bluetooth"
                        : "Ban do ngoai tuyen";
                    color: #F1F5F9;
                    font-size: 24px;
                }
                Text {
                    text: "Chay song song tu USB /data_persist. Khong ghi de U-Boot, kernel 3.0.35 hay SPI-NOR.";
                    color: #94A3B8;
                    font-size: 14px;
                    wrap: word-wrap;
                }
                HorizontalLayout {
                    spacing: 12px;
                    Rectangle {
                        height: 44px;
                        background: root.active_tab == 0 ? #E11D48 : #171D2A;
                        border-radius: 8px;
                        TouchArea { clicked => { root.switch_tab(0); } }
                        Text { text: "Tong quan"; color: #F1F5F9; font-size: 13px; horizontal-alignment: center; vertical-alignment: center; }
                    }
                    Rectangle {
                        height: 44px;
                        background: root.active_tab == 1 ? #E11D48 : #171D2A;
                        border-radius: 8px;
                        TouchArea { clicked => { root.switch_tab(1); } }
                        Text { text: "Media"; color: #F1F5F9; font-size: 13px; horizontal-alignment: center; vertical-alignment: center; }
                    }
                    Rectangle {
                        height: 44px;
                        background: root.active_tab == 2 ? #E11D48 : #171D2A;
                        border-radius: 8px;
                        TouchArea { clicked => { root.switch_tab(2); } }
                        Text { text: "Ban do"; color: #F1F5F9; font-size: 13px; horizontal-alignment: center; vertical-alignment: center; }
                    }
                }
            }
        }

        // Thanh day co nut Ve Mazda goc
        Rectangle {
            height: 60px;
            background: #0F131C;
            HorizontalLayout {
                padding-left: 20px;
                padding-right: 20px;
                alignment: end;
                Rectangle {
                    width: 190px;
                    height: 40px;
                    background: #1E293B;
                    border-radius: 8px;
                    TouchArea { clicked => { root.exit_to_stock(); } }
                    Text {
                        text: "Ve Mazda goc";
                        color: #F1F5F9;
                        font-size: 13px;
                        horizontal-alignment: center;
                        vertical-alignment: center;
                    }
                }
            }
        }
    }
}`,
      },
      {
        id: 'musl-main-rs',
        path: 'src/main.rs',
        language: 'rust',
        description: 'Vòng lặp /dev/fb0 có kiểm tra USB marker và thoát sạch về giao diện zin',
        content: `use memmap2::MmapMut;
use slint::platform::software_renderer::{MinimalSoftwareWindow, RepaintBufferType, Rgb565Pixel};
use slint::platform::{Platform, WindowAdapter};
use slint::{PhysicalSize, PlatformError};
use std::fs::OpenOptions;
use std::path::Path;
use std::rc::Rc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::time::{Duration, Instant};

slint::include_modules!();

const WIDTH: usize = 800;
const HEIGHT: usize = 480;
const FB_PATH: &str = "/dev/fb0";
const USB_MARKER: &str = "/tmp/mnt/sda1/cmu150-rust.enable";

struct FbPlatform {
    window: Rc<MinimalSoftwareWindow>,
    start: Instant,
}

impl Platform for FbPlatform {
    fn create_window_adapter(&self) -> Result<Rc<dyn WindowAdapter>, PlatformError> {
        Ok(self.window.clone())
    }

    fn duration_since_start(&self) -> Duration {
        self.start.elapsed()
    }
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Cơ chế an toàn: chỉ chạy khi có file đánh dấu trên USB
    if !Path::new(USB_MARKER).exists() {
        eprintln!("Khong thay {USB_MARKER}, giu nguyen giao dien Mazda goc.");
        return Ok(());
    }

    let running = Arc::new(AtomicBool::new(true));
    let fb_file = OpenOptions::new().read(true).write(true).open(FB_PATH)?;
    let mut fb_map = unsafe { MmapMut::map_mut(&fb_file)? };

    let window = MinimalSoftwareWindow::new(RepaintBufferType::ReusedBuffer);
    window.set_size(PhysicalSize::new(WIDTH as u32, HEIGHT as u32));
    slint::platform::set_platform(Box::new(FbPlatform {
        window: window.clone(),
        start: Instant::now(),
    }))?;

    let ui = CmuLiteShell::new()?;
    let exit_flag = Arc::clone(&running);
    ui.on_exit_to_stock(move || {
        exit_flag.store(false, Ordering::SeqCst);
    });
    let ui_weak = ui.as_weak();
    ui.on_switch_tab(move |tab| {
        if let Some(app) = ui_weak.upgrade() {
            app.set_active_tab(tab);
        }
    });
    ui.show()?;

    // KHÔNG đụng vào tiến trình watchdog Renesas V850 và Camera lùi gốc
    let mut back_buf = vec![Rgb565Pixel(0); WIDTH * HEIGHT];
    while running.load(Ordering::SeqCst) {
        if !Path::new(USB_MARKER).exists() {
            // Rút USB -> tự thoát an toàn về hệ thống gốc
            break;
        }
        slint::platform::update_timers_and_animations();
        window.draw_if_needed(|renderer| {
            renderer.render(&mut back_buf, WIDTH);
            for (i, px) in back_buf.iter().enumerate() {
                let idx = i * 2;
                if idx + 1 < fb_map.len() {
                    let bytes = px.0.to_le_bytes();
                    fb_map[idx] = bytes[0];
                    fb_map[idx + 1] = bytes[1];
                }
            }
        });
        std::thread::sleep(Duration::from_millis(16));
    }

    Ok(())
}`,
      },
      {
        id: 'musl-run-usb-sh',
        path: 'scripts/run-from-usb.sh',
        language: 'bash',
        description: 'Script chạy thử từ USB không ghi đè SPI-NOR / relfs / Camera lùi',
        content: `#!/usr/bin/env bash
set -euo pipefail

USB_DIR="\${USB_DIR:-/tmp/mnt/sda1}"
APP_BIN="$USB_DIR/cmu150-shell-musl"
MARKER="$USB_DIR/cmu150-rust.enable"
LOG="/tmp/cmu150-rust.log"

# Chi khoi chay khi co du binary va marker tren USB
if [ ! -x "$APP_BIN" ] || [ ! -f "$MARKER" ]; then
  echo "Bo qua: khong thay binary hoac marker tren USB." >> "$LOG"
  exit 0
fi

echo "[$(date)] Khoi chay CMU150 Rust shell (che do USB song song)" >> "$LOG"
# Khong tat daemon V850 watchdog hay camera lui goc
"$APP_BIN" >> "$LOG" 2>&1 || true
echo "[$(date)] Da thoat an toan, tra lai quyen hien thi cho OS goc." >> "$LOG"`,
      },
      {
        id: 'musl-build-sh',
        path: 'scripts/build-and-stage.sh',
        language: 'bash',
        description: 'Biên dịch tĩnh ARMv7 musl bằng cargo-zigbuild và kiểm tra ELF đầu ra',
        content: `#!/usr/bin/env bash
set -euo pipefail

# Yêu cầu đã cài: rustup target add armv7-unknown-linux-musleabihf + cargo-zigbuild + zig
if command -v cargo-zigbuild >/dev/null 2>&1; then
  cargo zigbuild --release --target armv7-unknown-linux-musleabihf
else
  cargo build --release --target armv7-unknown-linux-musleabihf
fi

BIN="target/armv7-unknown-linux-musleabihf/release/cmu150-shell-musl"

# Xác nhận binary là ELF ARM 32-bit tĩnh (không phụ thuộc glibc cũ)
file "$BIN"
ls -lh "$BIN"

echo "Hoan tat! Chep $BIN, scripts/run-from-usb.sh va file rong cmu150-rust.enable len USB FAT32."`,
      },
      {
        id: 'musl-compat-notes',
        path: 'COMPATIBILITY.md',
        language: 'markdown',
        description: 'Checklist an toàn cho Linux 3.0.35 & rollback về zin 100%',
        content: `# Lộ trình an toàn trên CMU150 OS 59.00.545 4A N

1. **Giữ zin nền hệ thống**: Không sửa SPI-NOR, U-Boot, kernel Linux 3.0.35, phân vùng relfs, watchdog Renesas V850 hay đường Camera lùi gốc.
2. **Dùng musl tĩnh**: Tránh lỗi lệch phiên bản glibc giữa máy build hiện đại và rootfs cũ của Mazda.
3. **Kiểm tra syscall cũ**: Thử binary trên Linux 3.0.35 để đảm bảo không gặp lỗi ENOSYS (các syscall mới như getrandom/statx).
4. **Cơ chế thoát nhanh**: Rút USB hoặc bấm "Ve Mazda goc" để app thoát ngay và trả màn hình lại cho hệ thống cũ.`,
      },
      {
        id: 'musl-gh-workflow',
        path: '.github/workflows/build-armv7.yml',
        language: 'yaml',
        description: 'Tự động build file chạy ARMv7 tĩnh trên GitHub Actions (miễn phí)',
        content: `name: Build ARMv7 Mazda 2 (CMU150)

on:
  push:
    branches:
      - main
      - master
  workflow_dispatch: {}

jobs:
  build-armv7:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
        with:
          targets: armv7-unknown-linux-musleabihf
      - uses: mlugg/setup-zig@v2
        with:
          version: 0.13.0
      - uses: taiki-e/install-action@v2
        with:
          tool: cargo-zigbuild
      - name: Bien dich binary tinh ARMv7
        run: cargo zigbuild --release --target armv7-unknown-linux-musleabihf
      - name: Dong goi thu muc USB FAT32
        run: |
          mkdir -p dist-usb
          cp target/armv7-unknown-linux-musleabihf/release/cmu150-shell-musl dist-usb/
          cp scripts/run-from-usb.sh dist-usb/
          touch dist-usb/cmu150-rust.enable
          file dist-usb/cmu150-shell-musl
      - uses: actions/upload-artifact@v4
        with:
          name: cmu150-mazda2-usb
          path: dist-usb/
`,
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
