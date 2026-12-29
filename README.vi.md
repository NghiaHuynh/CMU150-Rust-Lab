# CMU150 Rust Lab

[English](README.md) · [Tiếng Việt](README.vi.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Español](README.es.md)

**Trình mô phỏng màn hình 800×480** và **bàn thiết kế kiến trúc Rust** cho **Mazda Connect CMU150 (OS 59.00.545 4A N)** — nền tảng NXP i.MX6 Dual Cortex-A9 (ARMv7), 1 GB DDR3 (~764 MB khả dụng), Vivante GC2000/GC355, MCU phụ Renesas V850 và TI WiLink WL18xx.

---

## Phần About gợi ý cho GitHub

- **Mô tả (Description)**: `Trình mô phỏng 800×480, kiến trúc Rust/Slint và trình tạo gói GitHub Actions ARMv7 musl tĩnh cho Mazda Connect CMU150 (OS 59.00.545 4A N).`
- **Topics**: `mazda-connect`, `cmu150`, `rust`, `slint`, `imx6`, `armv7`, `musl`, `automotive-hmi`, `drm-kms`, `github-actions`

---

## Tính năng chính

- **Mô phỏng 800×480 & Cụm núm xoay HMI Commander**: Đầy đủ 5 phân hệ (menu chính cung tròn, FM/AM/Bluetooth A2DP & HFP, Camera lùi kèm vạch đánh lái động CAN, Android Auto / CarPlay có dây, thông tin xe & bản đồ ngoại tuyến) cùng lớp xem vùng vẽ lại *dirty-rect*.
- **Kiến trúc Full-Stack Rust (4 tầng)**: Khám phá từ BootROM/HAB → Bootloader `no_std` → Kernel ARMv7 → Slint DRM/KMS & dịch vụ kèm mã mẫu sao chép nhanh.
- **Ngân sách 1 GB RAM & Khởi động lạnh**: Mô phỏng phân bổ bộ nhớ DDR3 và ước lượng thời gian tới khung hình đầu tiên (`Slint Software` so với `GPU Etnaviv`).
- **Ma trận rủi ro phần cứng & 3 đường nạp thực tế**: Đối chiếu trực tiếp **Rust toàn phần** với **Linux 3.0.35 + Rust Userspace**.
- **Trình tạo gói Rust 4 bước & GitHub Actions**: Bấm chọn nền tảng, tính năng, định dạng màu (`BGRA32`/`RGB565`) để tải gói `.sh` và file `.github/workflows/build-armv7.yml` tự biên dịch ARMv7 tĩnh miễn phí trên GitHub.

---

## Lưu ý kỹ thuật quan trọng (`OS 59.00.545 4A N`)

> Đầu CMU150 thương mại đã khóa cầu chì **NXP HAB (Closed)** trong BootROM cứng. Do đó **không thể nạp bootloader/kernel Rust chưa ký** trực tiếp lên phần cứng nguyên bản.

Hướng thực tế và an toàn nhất cho **Mazda 2 2018 / CMU150**:
1. Giữ nguyên **U-Boot, kernel Linux 3.0.35, watchdog Renesas V850 và Camera lùi gốc**.
2. Biên dịch binary tĩnh **`armv7-unknown-linux-musleabihf`** thông qua workflow GitHub Actions có sẵn (`cargo-zigbuild`).
3. Chạy song song từ **USB FAT32** với file đánh dấu `cmu150-rust.enable` (rút USB hoặc bấm **Ve Mazda goc** là quay về hệ thống gốc ngay).

---

## Hướng dẫn chi tiết tạo Artifact `cmu150-mazda2-usb` (không cần cài gì trên máy)

Bạn **không cần** cài Rust, Zig, Docker hay WSL2 trên máy tính để lấy file chạy ARMv7 cho Mazda 2 2018. Hãy dùng chính gói Rust xuất ra từ mục **Tạo gói Rust** trong ứng dụng này:

1. **Lấy gói dự án**: Mở mục **Tạo gói Rust**, bấm chọn theo 3 bước rồi bấm **Tải gói hoàn chỉnh (.sh)** (hoặc bấm **Tải riêng `build-armv7.yml`** nếu bạn chỉ cần file workflow).
2. **Tạo repo GitHub mới & đưa mã nguồn lên**:
   - Trên GitHub, bấm **New repository** (chọn Public hoặc Private đều được).
   - Đưa đủ các tệp của gói dự án lên nhánh `main`: `Cargo.toml`, `build.rs`, `.cargo/config.toml`, `ui/main.slint`, `src/main.rs`, `run-from-usb.sh` và `.github/workflows/build-armv7.yml`.
   - *Mẹo quan trọng:* Nếu tải lên bằng trình duyệt bị bỏ sót thư mục ẩn `.github/`, hãy bấm **Add file → Create new file**, gõ đúng đường dẫn `.github/workflows/build-armv7.yml` rồi dán nội dung file workflow vào và bấm **Commit**.
3. **Chạy build tự động trên đám mây**:
   - Mở tab **Actions** trong repo GitHub.
   - Chọn **Build ARMv7 Mazda 2 (CMU150)** ở cột bên trái.
   - Bấm **Run workflow** → giữ nhánh `main` → bấm **Run workflow**.
   - Đợi dấu tích xanh hoàn tất. Máy chủ Linux miễn phí của GitHub sẽ tự cài `armv7-unknown-linux-musleabihf`, Zig (`mlugg/setup-zig@v2`) và `cargo-zigbuild` (`taiki-e/install-action@v2`), biên dịch tĩnh, kiểm tra ELF bằng `file` và đóng gói sẵn thư mục `dist-usb/`.
4. **Tải Artifact `cmu150-mazda2-usb`**:
   - Bấm vào lượt chạy vừa xanh → kéo xuống phần **Artifacts**.
   - Bấm tải **`cmu150-mazda2-usb`** (file `.zip`).
5. **Giải nén & chép thẳng 3 tệp vào gốc USB định dạng FAT32**:
   - `cmu150-shell-musl` — binary ARMv7 32-bit tĩnh (không lệ thuộc `glibc` cũ của Linux 3.0.35)
   - `run-from-usb.sh` — script chạy song song an toàn (không đụng watchdog V850 và Camera lùi gốc)
   - `cmu150-rust.enable` — file rỗng đánh dấu cho phép chạy (rút USB là tự về giao diện Mazda gốc)
   - *(File `LUA-CHON.txt` đi kèm chỉ để bạn xem lại các tùy chọn đã chọn.)*

> **Lưu ý cho Mazda 2 2018 (`OS 59.00.545 4A N`)**: Do bản firmware này đã vá chạy tự động từ USB, 3 tệp trên chỉ giúp chuẩn bị USB an toàn; để kích hoạt `run-from-usb.sh` trên đầu xe thật bạn vẫn cần quyền SSH (đã mở qua cổng UART 3.3V) khi xe đỗ ở số `P`. Hãy kiểm tra đúng định dạng màu `/dev/fb0` (`BGRA32` hay `RGB565`).

---

## Tạo bộ cài Windows `.exe` (Tauri v2 · kiểu Setup.exe)

Repo này đã kèm sẵn cấu hình **Tauri v2** (`src-tauri/`) và workflow GitHub Actions (`.github/workflows/build-windows-exe.yml`) để biên dịch bộ cài **NSIS `.exe` nhỏ gọn (~8–15 MB)** ngay trên máy chủ `windows-latest` mà không cần cài Rust hay Visual Studio trên máy cá nhân:

1. Đồng bộ toàn bộ repo lên GitHub (đảm bảo có đủ thư mục `src-tauri/` và file `.github/workflows/build-windows-exe.yml` trên nhánh `main`).
2. Mở tab **Actions** → chọn **Build Windows EXE (Tauri v2)** → bấm **Run workflow**.
3. Chờ hoàn tất màu xanh → kéo xuống **Artifacts** → tải **`CMU150-Rust-Lab-Setup-Windows`**.
4. Giải nén và chạy file `CMU150 Rust Lab_*_x64-setup.exe` (mặc định cài cho người dùng hiện tại, không yêu cầu quyền Admin).

> Lưu ý: Bộ cài `.exe` giúp chạy **CMU150 Rust Lab** độc lập như phần mềm Windows (tương tự dạng công cụ desktop), không thể tự vượt khóa USB của firmware `59.00.545 4A N` trên đầu xe thật.

## Chạy ứng dụng trên máy

```bash
npm install
npm run dev
```

Build bản phát hành:

```bash
npm run build
```

## Giấy phép

Apache-2.0
