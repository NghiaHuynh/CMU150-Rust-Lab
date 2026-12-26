# CMU150 Rust Lab

[English](README.md) · [Tiếng Việt](README.vi.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Español](README.es.md)

面向 **Mazda Connect CMU150（OS 59.00.545 4A N）** 的交互式 **800×480 HMI 模拟器** 与 **Rust 架构工作台** —— 硬件平台为 NXP i.MX6 Dual Cortex-A9（ARMv7）、1 GB DDR3（约 764 MB 可用）、Vivante GC2000/GC355、Renesas V850 协处理器以及 TI WiLink WL18xx。

---

## GitHub About 推荐配置

- **Description**: `Interactive 800×480 HMI simulator, Rust/Slint architecture workbench, and GitHub Actions ARMv7 static musl builder for Mazda Connect CMU150 (OS 59.00.545 4A N).`
- **Topics**: `mazda-connect`, `cmu150`, `rust`, `slint`, `imx6`, `armv7`, `musl`, `automotive-hmi`, `drm-kms`, `github-actions`

---

## 核心功能

- **800×480 实时模拟器与 HMI 旋钮**：内置主菜单、FM/AM/蓝牙 A2DP 与 HFP 通话模拟、带 CAN 动态倒车轨迹线的倒车影像、有线 Android Auto / CarPlay 握手预览、离线矢量地图、车辆信息以及 Slint dirty-rect 重绘可视化。
- **全栈 Rust 四层架构浏览器**：展示 BootROM/HAB → `no_std` Bootloader → ARMv7 内核 → Slint DRM/KMS 与系统服务，附可复制的 Rust/Slint 代码示例。
- **1 GB DDR3 内存与启动预算**：动态比较 `Slint Software (dirty-rect)` 与 `GPU Etnaviv/GLES2` 的内存占用和首帧启动时间。
- **硬件可行性矩阵与部署路径对比**：直接对比 **全栈 Rust 重写** 与 **Linux 3.0.35 + Rust 用户态**。
- **4 步向导与 GitHub Actions 自动构建**：点选目标平台、功能模块和帧缓冲格式（`BGRA32`/`RGB565`），一键导出项目脚本及 `.github/workflows/build-armv7.yml`，使用 `cargo-zigbuild` 在云端免费编译 ARMv7 静态二进制。

---

## 硬件安全说明（`OS 59.00.545 4A N`）

> 量产版 CMU150 的 **NXP HAB（High Assurance Boot）** 熔丝已处于 **Closed** 状态，BootROM 会强制校验 OEM 数字签名，因此**无法在原厂主板上直接刷入未签名的裸机 Rust Bootloader 或内核**。

在原厂 **2018 Mazda 2 / CMU150** 上的可行做法：
1. 保留原厂 **U-Boot、Linux 3.0.35 内核、Renesas V850 看门狗及原车倒车影像链路**。
2. 通过内置 GitHub Actions（`cargo-zigbuild`）编译 **`armv7-unknown-linux-musleabihf`** 静态二进制。
3. 使用 **FAT32 U 盘** 与标记文件 `cmu150-rust.enable` 并行试运行（拔出 U 盘或点击退出即可恢复原厂界面）。

---

## 零本地安装生成 `cmu150-mazda2-usb` Artifact 详细步骤

你**无需**在电脑上安装 Rust、Zig、Docker 或 WSL2，即可通过 GitHub Actions 生成可直接拷入 FAT32 U 盘的 3 个文件（使用本应用 **Tạo gói Rust** 导出的包）：

1. **导出项目包**：打开 **Tạo gói Rust**，点选 3 步配置后下载 `create-cmu150-mazda2-rust.sh`（或单独下载 `build-armv7.yml`）。
2. **创建 GitHub 仓库并上传文件**：
   - 在 GitHub 新建仓库（Public 或 Private 均可），将 `Cargo.toml`、`build.rs`、`.cargo/config.toml`、`ui/main.slint`、`src/main.rs`、`run-from-usb.sh` 和 `.github/workflows/build-armv7.yml` 上传到 `main` 分支。
   - *提示：* 网页端上传有时会忽略 `.github/` 隐藏目录；如缺失，请使用 **Add file → Create new file** 手动输入路径 `.github/workflows/build-armv7.yml` 并粘贴内容提交。
3. **触发云端编译**：
   - 打开仓库的 **Actions** 标签页 → 左侧选择 **Build ARMv7 Mazda 2 (CMU150)** → 点击 **Run workflow**（分支 `main`）。
   - GitHub 云端服务器会自动安装 `armv7-unknown-linux-musleabihf`、Zig（`mlugg/setup-zig@v2`）与 `cargo-zigbuild`（`taiki-e/install-action@v2`），静态编译并使用 `file` 校验输出后打包 `dist-usb/`。
4. **下载 Artifact**：运行变绿后，进入该次记录页面底部 **Artifacts**，下载 **`cmu150-mazda2-usb`**（`.zip`）。
5. **解压并将 3 个文件直接拷入 FAT32 U 盘根目录**：
   - `cmu150-shell-musl` — 静态链接的 32 位 ARMv7 二进制文件
   - `run-from-usb.sh` — 安全并行启动脚本（保留 V850 看门狗与原车倒车影像）
   - `cmu150-rust.enable` — 空标记文件（拔出 U 盘即恢复原厂界面）
   - *（附带的 `LUA-CHON.txt` 仅用于记录所选配置。）*

> **Mazda 2 2018（`OS 59.00.545 4A N`）提示**：该版本已封堵 U 盘自动运行，拷好 3 个文件后仍需在 `P` 挡停车状态下通过 SSH（经 3.3V UART 开启）手动执行 `run-from-usb.sh`，并确认 `/dev/fb0` 像素格式（`BGRA32` / `RGB565`）。

---

## 本地运行

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
```

## 许可证

Apache-2.0
