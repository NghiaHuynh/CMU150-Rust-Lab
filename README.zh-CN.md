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
