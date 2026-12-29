import type { WorkspaceFile } from './workspaceGenerator';

export type WizardTarget = 'mazda2_usb_musl' | 'imx6_dev_baremetal';
export type WizardPixelFormat = 'rgb565' | 'bgra32';
export type WizardTheme = 'dark_kodo' | 'auto_lights';
export type WizardHostOs = 'windows_wsl' | 'linux' | 'macos';
export type WizardFeatureId = 'vehicle' | 'media' | 'map' | 'camera' | 'projection';

export interface WizardSelections {
  target: WizardTarget;
  features: WizardFeatureId[];
  pixelFormat: WizardPixelFormat;
  theme: WizardTheme;
  hostOs: WizardHostOs;
  doubleBuffer: boolean;
}

export const DEFAULT_WIZARD_SELECTIONS: WizardSelections = {
  target: 'mazda2_usb_musl',
  features: ['vehicle', 'media', 'map'],
  pixelFormat: 'bgra32',
  theme: 'dark_kodo',
  hostOs: 'windows_wsl',
  doubleBuffer: true,
};

const FEATURE_META: Record<
  WizardFeatureId,
  { label: string; slintTitle: string; shortNote: string }
> = {
  vehicle: {
    label: 'Thông tin xe & CAN',
    slintTitle: 'Thong tin xe',
    shortNote: 'Tốc độ, RPM, nhiên liệu, điện áp',
  },
  media: {
    label: 'Nhạc / Radio / Bluetooth',
    slintTitle: 'Media & BT',
    shortNote: 'FM/AM, A2DP, gọi rảnh tay',
  },
  map: {
    label: 'Bản đồ ngoại tuyến',
    slintTitle: 'Ban do',
    shortNote: 'Bản đồ vector nhẹ trong 800×480',
  },
  camera: {
    label: 'Camera lùi & vạch lái',
    slintTitle: 'Camera lui',
    shortNote: 'Giữ đường gốc an toàn trên OS zin',
  },
  projection: {
    label: 'Android Auto / CarPlay',
    slintTitle: 'AA / CarPlay',
    shortNote: 'Khung USB AOA 2.0 / lưu ý MFi',
  },
};

export function getFeatureMeta(id: WizardFeatureId) {
  return FEATURE_META[id];
}

export function generateGithubWorkflowYaml(target: WizardTarget): string {
  if (target === 'imx6_dev_baremetal') {
    return `name: Build ARMv7 Bare-Metal

on:
  push:
    branches:
      - main
      - master
  workflow_dispatch: {}

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Lay ma nguon
        uses: actions/checkout@v4

      - name: Cai Rust ARMv7 no_std
        uses: dtolnay/rust-toolchain@stable
        with:
          targets: armv7a-none-eabihf

      - name: Bien dich workspace
        run: cargo build --release --workspace

      - name: Dong goi ket qua
        run: |
          mkdir -p dist-imx6
          find target/armv7a-none-eabihf/release -maxdepth 1 -type f -executable -exec cp {} dist-imx6/ \\;

      - name: Tai artifact
        uses: actions/upload-artifact@v4
        with:
          name: cmu150-imx6-baremetal
          path: dist-imx6/
`;
  }

  return `name: Build ARMv7 Mazda 2 (CMU150)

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
      - name: Lay ma nguon
        uses: actions/checkout@v4

      - name: Cai Rust ARMv7 musl
        uses: dtolnay/rust-toolchain@stable
        with:
          targets: armv7-unknown-linux-musleabihf

      - name: Cai Zig de link tinh
        uses: mlugg/setup-zig@v2
        with:
          version: 0.13.0

      - name: Cai cargo-zigbuild
        uses: taiki-e/install-action@v2
        with:
          tool: cargo-zigbuild

      - name: Bien dich binary tinh ARMv7
        run: cargo zigbuild --release --target armv7-unknown-linux-musleabihf

      - name: Dong goi thu muc USB FAT32
        run: |
          mkdir -p dist-usb
          cp target/armv7-unknown-linux-musleabihf/release/cmu150-shell-musl dist-usb/
          cp run-from-usb.sh dist-usb/
          touch dist-usb/cmu150-rust.enable
          cp LUA-CHON.txt dist-usb/ || true
          file dist-usb/cmu150-shell-musl
          ls -lh dist-usb/

      - name: Tai artifact ve may
        uses: actions/upload-artifact@v4
        with:
          name: cmu150-mazda2-usb
          path: dist-usb/
`;
}

export function generateCustomBundle(sel: WizardSelections): {
  folderName: string;
  files: WorkspaceFile[];
  oneLineRunCmd: string;
} {
  const chosenFeatures = sel.features.length > 0 ? sel.features : (['vehicle'] as WizardFeatureId[]);
  const folderName =
    sel.target === 'mazda2_usb_musl' ? 'cmu150-mazda2-rust' : 'cmu150-imx6-baremetal';

  const tabsCode = chosenFeatures
    .map((fid, idx) => {
      const m = FEATURE_META[fid];
      return `                    Rectangle {
                        height: 44px;
                        horizontal-stretch: 1;
                        background: root.active_tab == ${idx} ? #E11D48 : #171D2A;
                        border-radius: 8px;
                        TouchArea { clicked => { root.switch_tab(${idx}); } }
                        Text { text: "${m.slintTitle}"; color: #F1F5F9; font-size: 13px; horizontal-alignment: center; vertical-alignment: center; }
                    }`;
    })
    .join('\n');

  const headingExpr = chosenFeatures
    .map((fid, idx) =>
      idx === chosenFeatures.length - 1
        ? `"${FEATURE_META[fid].slintTitle}"`
        : `root.active_tab == ${idx} ? "${FEATURE_META[fid].slintTitle}" : `,
    )
    .join('');

  const oneLineRunCmd =
    sel.hostOs === 'windows_wsl'
      ? `bash /mnt/c/Users/<TEN_USER>/Downloads/create-${folderName}.sh && cd ${folderName} && ./build-now.sh`
      : `bash ~/Downloads/create-${folderName}.sh && cd ${folderName} && ./build-now.sh`;

  if (sel.target === 'imx6_dev_baremetal') {
    return {
      folderName,
      oneLineRunCmd,
      files: [
        {
          id: 'bm-cargo',
          path: 'Cargo.toml',
          language: 'toml',
          description: 'Gói bare-metal Rust cho bo dev i.MX6 mở khóa (HAB Open)',
          content: `[workspace]
resolver = "2"
members = ["crates/cmu-boot", "crates/cmu-kernel", "crates/cmu-ui"]

[workspace.dependencies]
slint = { version = "1.19", default-features = false, features = ["compat-1-18", "renderer-software"] }

[profile.release]
opt-level = "s"
lto = true
panic = "abort"`,
        },
        {
          id: 'bm-config',
          path: '.cargo/config.toml',
          language: 'toml',
          description: 'Mục tiêu armv7a-none-eabihf (không hệ điều hành)',
          content: `[build]
target = "armv7a-none-eabihf"

[target.armv7a-none-eabihf]
rustflags = ["-C", "target-cpu=cortex-a9", "-C", "link-arg=-Tmemory.x"]`,
        },
        {
          id: 'bm-memory',
          path: 'memory.x',
          language: 'ld',
          description: `Bố trí DDR3 1 GB cho 800×480 (${sel.pixelFormat.toUpperCase()})`,
          content: `MEMORY
{
    BOOT_RAM  (rwx) : ORIGIN = 0x10000000, LENGTH = 8M
    KERNEL    (rwx) : ORIGIN = 0x10800000, LENGTH = 40M
    FB_DMA    (rw)  : ORIGIN = 0x13000000, LENGTH = ${sel.doubleBuffer ? '4M' : '2M'}
    USERSPACE (rwx) : ORIGIN = 0x13400000, LENGTH = 708M
}`,
        },
        {
          id: 'bm-ui',
          path: 'crates/cmu-ui/ui/main.slint',
          language: 'slint',
          description: `Giao diện Slint 800×480 gồm ${chosenFeatures.length} mục đã chọn`,
          content: `export component CmuShell inherits Window {
    width: 800px;
    height: 480px;
    background: ${sel.theme === 'dark_kodo' ? '#0B0E14' : '#111827'};
    in-out property <int> active_tab: 0;
    callback switch_tab(int);

    VerticalLayout {
        padding: 24px;
        spacing: 16px;
        Text { text: ${headingExpr}; color: #F1F5F9; font-size: 24px; }
        HorizontalLayout {
            spacing: 10px;
${tabsCode}
        }
    }
}`,
        },
        {
          id: 'bm-build',
          path: 'build-now.sh',
          language: 'bash',
          description: 'Script tự kiểm tra và biên dịch workspace ARMv7 no_std',
          content: `#!/usr/bin/env bash
set -euo pipefail
rustup target add armv7a-none-eabihf || true
cargo build --release --workspace
echo "Da tao xong artifact cho bo dev i.MX6 (HAB Open)."`,
        },
        {
          id: 'bm-gh-workflow',
          path: '.github/workflows/build-armv7.yml',
          language: 'yaml',
          description: 'Build tự động ARMv7 trên GitHub Actions, không cần cài trên máy',
          content: generateGithubWorkflowYaml('imx6_dev_baremetal'),
        },
      ],
    };
  }

  // Default & recommended: Mazda 2 2018 (Linux 3.0.35 + static musl + safe USB run)
  const drawLoop =
    sel.pixelFormat === 'bgra32'
      ? `            renderer.render(&mut back_buf, WIDTH);
            for (i, px) in back_buf.iter().enumerate() {
                let idx = i * 4;
                if idx + 3 < fb_map.len() {
                    fb_map[idx] = px.b;
                    fb_map[idx + 1] = px.g;
                    fb_map[idx + 2] = px.r;
                    fb_map[idx + 3] = 0xFF;
                }
            }`
      : `            renderer.render(&mut back_buf, WIDTH);
            for (i, px) in back_buf.iter().enumerate() {
                let idx = i * 2;
                if idx + 1 < fb_map.len() {
                    let bytes = px.0.to_le_bytes();
                    fb_map[idx] = bytes[0];
                    fb_map[idx + 1] = bytes[1];
                }
            }`;

  const backBufInit =
    sel.pixelFormat === 'bgra32'
      ? 'let mut back_buf = vec![Rgb8Pixel::default(); WIDTH * HEIGHT];'
      : 'let mut back_buf = vec![Rgb565Pixel(0); WIDTH * HEIGHT];';

  const slintPixelImport =
    sel.pixelFormat === 'bgra32'
      ? 'use slint::Rgb8Pixel;'
      : 'use slint::platform::software_renderer::Rgb565Pixel;';

  const usbFilesContent = `# USB FAT32 — Chép 3 tệp sau vào gốc USB:
# 1. cmu150-shell-musl (sinh ra sau khi chạy ./build-now.sh)
# 2. run-from-usb.sh
# 3. cmu150-rust.enable (file rỗng đánh dấu cho phép chạy)
#
# Cấu hình bạn đã chọn:
# - Nền tảng: Mazda 2 2018 (CMU150 OS 59.00.545 4A N, Linux 3.0.35)
# - Định dạng /dev/fb0: ${sel.pixelFormat === 'bgra32' ? '32-bit BGRA' : '16-bit RGB565'}
# - Chế độ đệm: ${sel.doubleBuffer ? 'Double buffer' : 'Single buffer'}
# - Giao diện: ${sel.theme === 'dark_kodo' ? 'Tối Kodo Crimson' : 'Tự động theo đèn xe'}
# - Phân hệ: ${chosenFeatures.map((f) => FEATURE_META[f].label).join(', ')}`;

  return {
    folderName,
    oneLineRunCmd,
    files: [
      {
        id: 'wz-cargo',
        path: 'Cargo.toml',
        language: 'toml',
        description: 'Gói userspace Rust tĩnh đã cấu hình theo lựa chọn của bạn',
        content: `[package]
name = "cmu150-shell-musl"
version = "0.1.0"
edition = "2021"
license = "MIT OR Apache-2.0"

[dependencies]
slint = { version = "1.19", default-features = false, features = [
    "compat-1-18",
    "std",
    "renderer-software",
] }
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
        id: 'wz-build-rs',
        path: 'build.rs',
        language: 'rust',
        description: 'Biên dịch ui/main.slint lúc build',
        content: `fn main() {
    slint_build::compile("ui/main.slint").expect("Khong bien dich duoc ui/main.slint");
}`,
      },
      {
        id: 'wz-cargo-cfg',
        path: '.cargo/config.toml',
        language: 'toml',
        description: 'Target ARMv7 musl tĩnh tương thích cargo-zigbuild',
        content: `[build]
target = "armv7-unknown-linux-musleabihf"

[target.armv7-unknown-linux-musleabihf]
rustflags = [
    "-C", "target-cpu=cortex-a9",
    "-C", "target-feature=+crt-static",
]`,
      },
      {
        id: 'wz-ui',
        path: 'ui/main.slint',
        language: 'slint',
        description: `Giao diện 800×480 gồm ${chosenFeatures.length} mục đã chọn + nút Về Mazda gốc`,
        content: `export component CmuSelectedShell inherits Window {
    width: 800px;
    height: 480px;
    background: ${sel.theme === 'dark_kodo' ? '#0B0E14' : '#101622'};

    in-out property <int> active_tab: 0;
    in-out property <string> info_line: "Mazda 2 2018 · Giu nguyen Camera lui & V850 goc";

    callback switch_tab(int);
    callback exit_to_stock();

    VerticalLayout {
        Rectangle {
            height: 40px;
            background: #121721;
            HorizontalLayout {
                padding-left: 20px;
                padding-right: 20px;
                alignment: space-between;
                Text { text: "CMU150 Rust Shell"; color: #F1F5F9; font-size: 14px; vertical-alignment: center; }
                Text { text: root.info_line; color: #94A3B8; font-size: 12px; vertical-alignment: center; }
            }
        }

        Rectangle {
            vertical-stretch: 1;
            VerticalLayout {
                padding: 28px;
                spacing: 18px;
                Text {
                    text: ${headingExpr};
                    color: #F1F5F9;
                    font-size: 26px;
                }
                Text {
                    text: "Chay an toan tu USB FAT32 · Dinh dang khung hinh: ${sel.pixelFormat.toUpperCase()}";
                    color: #94A3B8;
                    font-size: 13px;
                }
                HorizontalLayout {
                    spacing: 10px;
${tabsCode}
                }
            }
        }

        Rectangle {
            height: 60px;
            background: #0F131C;
            HorizontalLayout {
                padding-right: 20px;
                alignment: end;
                Rectangle {
                    width: 180px;
                    height: 38px;
                    background: #1E293B;
                    border-radius: 8px;
                    TouchArea { clicked => { root.exit_to_stock(); } }
                    Text { text: "Ve Mazda goc"; color: #F1F5F9; font-size: 13px; horizontal-alignment: center; vertical-alignment: center; }
                }
            }
        }
    }
}`,
      },
      {
        id: 'wz-main',
        path: 'src/main.rs',
        language: 'rust',
        description: `Xuất /dev/fb0 định dạng ${sel.pixelFormat.toUpperCase()} + tự thoát khi rút USB`,
        content: `use memmap2::MmapMut;
use slint::platform::software_renderer::{MinimalSoftwareWindow, RepaintBufferType};
use slint::platform::{Platform, WindowAdapter};
use slint::{PhysicalSize, PlatformError};
${slintPixelImport}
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
    if !Path::new(USB_MARKER).exists() {
        eprintln!("Khong thay {USB_MARKER} — giu nguyen giao dien Mazda goc.");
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

    let ui = CmuSelectedShell::new()?;
    let exit_flag = Arc::clone(&running);
    ui.on_exit_to_stock(move || exit_flag.store(false, Ordering::SeqCst));
    let weak = ui.as_weak();
    ui.on_switch_tab(move |tab| {
        if let Some(app) = weak.upgrade() {
            app.set_active_tab(tab);
        }
    });
    ui.show()?;

    ${backBufInit}
    while running.load(Ordering::SeqCst) {
        if !Path::new(USB_MARKER).exists() {
            break;
        }
        slint::platform::update_timers_and_animations();
        window.draw_if_needed(|renderer| {
${drawLoop}
        });
        std::thread::sleep(Duration::from_millis(16));
    }

    Ok(())
}`,
      },
      {
        id: 'wz-build-now',
        path: 'build-now.sh',
        language: 'bash',
        description: 'Một lệnh duy nhất để biên dịch ra binary ARMv7 tĩnh',
        content: `#!/usr/bin/env bash
set -euo pipefail

if ! command -v rustc >/dev/null 2>&1; then
  echo "Chua co Rust. Cai bang: curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh"
  exit 1
fi

rustup target add armv7-unknown-linux-musleabihf

if command -v cargo-zigbuild >/dev/null 2>&1; then
  cargo zigbuild --release --target armv7-unknown-linux-musleabihf
else
  echo "Chua thay cargo-zigbuild. Hay cai cargo-zigbuild + zig roi chay lai ./build-now.sh"
  exit 1
fi

mkdir -p dist-usb
cp target/armv7-unknown-linux-musleabihf/release/cmu150-shell-musl dist-usb/
cp run-from-usb.sh dist-usb/
touch dist-usb/cmu150-rust.enable

echo ""
echo "XONG! Toan bo 3 tep san sang cho USB FAT32 nam trong thu muc: ./dist-usb/"
file dist-usb/cmu150-shell-musl`,
      },
      {
        id: 'wz-run-usb',
        path: 'run-from-usb.sh',
        language: 'bash',
        description: 'Script chạy song song trên USB, giữ zin V850 & Camera lùi',
        content: `#!/usr/bin/env bash
set -euo pipefail

USB_DIR="\${USB_DIR:-/tmp/mnt/sda1}"
APP_BIN="$USB_DIR/cmu150-shell-musl"
MARKER="$USB_DIR/cmu150-rust.enable"
LOG="/tmp/cmu150-rust.log"

if [ ! -x "$APP_BIN" ] || [ ! -f "$MARKER" ]; then
  exit 0
fi

"$APP_BIN" >> "$LOG" 2>&1 || true`,
      },
      {
        id: 'wz-summary',
        path: 'LUA-CHON.txt',
        language: 'text',
        description: 'Tóm tắt cấu hình đã chọn trong trình tạo',
        content: usbFilesContent,
      },
      {
        id: 'wz-gh-workflow',
        path: '.github/workflows/build-armv7.yml',
        language: 'yaml',
        description: 'Build tự động ra artifact cmu150-mazda2-usb trên GitHub Actions',
        content: generateGithubWorkflowYaml('mazda2_usb_musl'),
      },
    ],
  };
}
