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
