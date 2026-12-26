# CMU150 Rust Lab

[English](README.md) · [Tiếng Việt](README.vi.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Español](README.es.md)

Interactive **800×480 HMI simulator** and **Rust architecture workbench** for the **Mazda Connect CMU150 (OS 59.00.545 4A N)** — NXP i.MX6 Dual Cortex-A9 (ARMv7), 1 GB DDR3 (~764 MB usable), Vivante GC2000/GC355, Renesas V850 companion MCU, and TI WiLink WL18xx.

---

## About (GitHub Repository Settings)

- **Description**: `Interactive 800×480 HMI simulator, Rust/Slint architecture workbench, and GitHub Actions ARMv7 static musl builder for Mazda Connect CMU150 (OS 59.00.545 4A N).`
- **Topics**: `mazda-connect`, `cmu150`, `rust`, `slint`, `imx6`, `armv7`, `musl`, `automotive-hmi`, `drm-kms`, `github-actions`

---

## Key Features

- **800×480 Live HMI Simulator & Commander Knob**: Interactive Mazda arc menu, FM/AM/Bluetooth A2DP & HFP call simulation, reverse camera overlay with dynamic CAN steering guidelines, wired Android Auto / CarPlay handshake preview, offline vector map, vehicle telemetry, and Slint dirty-rect visualizer.
- **Full-Stack Rust Architecture Explorer**: 4-layer diagram from BootROM/HAB → Bootloader `no_std` → Kernel ARMv7 → Slint DRM/KMS & services, with crate hints and copyable Rust/Slint snippets.
- **1 GB DDR3 RAM & Cold-Boot Budget**: Real-time memory allocation visualizer and boot-time estimator comparing `Slint Software (dirty-rect)` vs `GPU Etnaviv/GLES2`.
- **Hardware Feasibility Matrix**: Side-by-side comparison of **Full Rust Rewrite** vs **Linux 3.0.35 + Rust Userspace**, plus the 3 real-world deployment paths on OS `59.00.545 4A N`.
- **Click-Through Package Generator (`Tạo gói Rust`)**: 4-step wizard generating customized `Cargo.toml`, `ui/main.slint`, `src/main.rs` (`BGRA32` / `RGB565`), USB safe-runner script, and ready-to-run **`.github/workflows/build-armv7.yml`** using `cargo-zigbuild`.

---

## Hardware Reality Check (`OS 59.00.545 4A N`)

> **Important:** Production CMU150 boards have **NXP HAB (High Assurance Boot) fused in Closed mode**. The immutable BootROM verifies OEM signatures before SPI-NOR or eMMC boots, so **unsigned bare-metal Rust bootloaders/kernels cannot run directly on stock hardware**.

The practical path on a real **2018 Mazda 2 / CMU150** is:
1. Keep the stock **U-Boot, Linux 3.0.35 kernel, Renesas V850 watchdog, and Reverse Camera pipeline** intact.
2. Compile a **static ARMv7 `musl` binary** (`armv7-unknown-linux-musleabihf`) via the included GitHub Actions workflow (`cargo-zigbuild`).
3. Stage it safely on a **FAT32 USB drive** with the sentinel file `cmu150-rust.enable` (pulling USB or pressing **Ve Mazda goc** returns cleanly to stock UI).

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## License

Apache-2.0
