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

## Build Artifact `cmu150-mazda2-usb` (Zero Local Installs)

You do **not** need Rust, Zig, Docker, or WSL2 on your computer to produce the ARMv7 binary. Follow these steps using the generated Rust package from **Tạo gói Rust** in this app:

1. **Generate the Rust package**: Open **Tạo gói Rust** in the web app, complete your 3 selections, and download `create-cmu150-mazda2-rust.sh` (or download `.github/workflows/build-armv7.yml` separately).
2. **Create a new GitHub repository**: Go to GitHub → **New repository** (public or private) and upload the project files from your package (`Cargo.toml`, `build.rs`, `.cargo/config.toml`, `ui/main.slint`, `src/main.rs`, `run-from-usb.sh`, and `.github/workflows/build-armv7.yml`).
   - *Tip:* Make sure the hidden folder `.github/workflows/build-armv7.yml` is committed to the `main` branch (GitHub's web upload ignores dotfiles sometimes — use **Add file → Create new file** and type `.github/workflows/build-armv7.yml` as the path if needed).
3. **Run the cloud build**:
   - Open the **Actions** tab in your GitHub repository.
   - Select **Build ARMv7 Mazda 2 (CMU150)** on the left sidebar.
   - Click **Run workflow** → choose branch `main` → **Run workflow**.
   - Wait for the job to turn green. The runner automatically installs `armv7-unknown-linux-musleabihf`, Zig (`mlugg/setup-zig@v2`), and `cargo-zigbuild` (`taiki-e/install-action@v2`), compiles the static binary, verifies it with `file`, and packs `dist-usb/`.
4. **Download the artifact**:
   - Open the completed workflow run and scroll down to **Artifacts**.
   - Click **`cmu150-mazda2-usb`** to download the `.zip` archive.
5. **Unzip and copy the 3 files straight to a FAT32 USB drive root**:
   - `cmu150-shell-musl` — statically linked 32-bit ARMv7 binary
   - `run-from-usb.sh` — safe side-by-side launcher (keeps V850 watchdog & Reverse Camera alive)
   - `cmu150-rust.enable` — empty sentinel file (remove the USB or file to return to stock UI)
   - *(Optional `LUA-CHON.txt` is included inside the zip as a summary of your selected options.)*

> **Note for Mazda 2 2018 (`OS 59.00.545 4A N`)**: Because USB autorun is patched on `59.00.545`, copying these 3 files to USB prepares the drive safely, and launching `run-from-usb.sh` still requires SSH access (opened via 3.3V UART) while parked in `P`. Verify `/dev/fb0` pixel format (`BGRA32` vs `RGB565`) before running.

---

## Build Windows Installer (`.exe` · Tauri v2)

This repository includes a lightweight **Tauri v2** desktop wrapper (`src-tauri/`) and a GitHub Actions workflow (`.github/workflows/build-windows-exe.yml`) that compiles a compact **NSIS `.exe` setup installer** on `windows-latest` without needing Visual Studio, Rust, or Node locally:

1. Push/sync this repository to GitHub (ensure `src-tauri/` and `.github/workflows/build-windows-exe.yml` are present on `main`).
2. Open the **Actions** tab → select **Build Windows EXE (Tauri v2)** → click **Run workflow**.
3. Wait for the Windows runner to complete, scroll down to **Artifacts**, and download **`CMU150-Rust-Lab-Setup-Windows`**.
4. Unzip and run the included `CMU150 Rust Lab_*_x64-setup.exe` installer (installs per-user by default — no administrator prompt required).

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
