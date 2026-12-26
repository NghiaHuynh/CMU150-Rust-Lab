# CMU150 Rust Lab

[English](README.md) · [Tiếng Việt](README.vi.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Español](README.es.md)

**Mazda Connect CMU150（OS 59.00.545 4A N）** 向けのインタラクティブな **800×480 HMI シミュレーター** および **Rust アーキテクチャ設計ワークベンチ**（NXP i.MX6 Dual Cortex-A9 ARMv7 / 1 GB DDR3・実効約 764 MB / Vivante GC2000・GC355 / Renesas V850 / TI WiLink WL18xx）。

---

## GitHub About 設定例

- **Description**: `Interactive 800×480 HMI simulator, Rust/Slint architecture workbench, and GitHub Actions ARMv7 static musl builder for Mazda Connect CMU150 (OS 59.00.545 4A N).`
- **Topics**: `mazda-connect`, `cmu150`, `rust`, `slint`, `imx6`, `armv7`, `musl`, `automotive-hmi`, `drm-kms`, `github-actions`

---

## 主な機能

- **800×480 HMI シミュレーター & コマンダーノブ**：ホームメニュー、FM/AM/Bluetooth A2DP・HFP 通話、CAN 連動の動的ガイド線付きバックカメラ、有線 Android Auto / CarPlay プレビュー、オフライン地図、車両情報、Slint dirty-rect 可視化を搭載。
- **フルスタック Rust 4層アーキテクチャ**：BootROM/HAB → `no_std` ブートローダー → ARMv7 カーネル → Slint DRM/KMS & サービスをコード例付きで確認可能。
- **1 GB DDR3 メモリ・起動時間見積もり**：`Slint Software (dirty-rect)` と `GPU Etnaviv/GLES2` の使用量と初回描画時間をリアルタイム比較。
- **ハードウェア実現性マトリクス**：**完全 Rust 化** と **Linux 3.0.35 + Rust ユーザー空間** の比較、および 3 つの実機導入ルートを収録。
- **4ステップ生成ウィザード & GitHub Actions**：ターゲット・機能・ピクセル形式（`BGRA32`/`RGB565`）を選ぶだけで、`cargo-zigbuild` ベースの `.github/workflows/build-armv7.yml` を含むパッケージを生成。

---

## 実機に関する重要事項（`OS 59.00.545 4A N`）

> 市販の CMU150 は **NXP HAB（High Assurance Boot）が Closed 状態** にヒューズ設定されており、**未署名の Rust ブートローダーやカーネルを純正基板で直接起動することはできません**。

実車（**2018年式 Mazda 2 / CMU150**）での現実的なアプローチ：
1. 純正の **U-Boot、Linux 3.0.35 カーネル、Renesas V850 ウォッチドッグ、純正バックカメラ経路** を保持。
2. 同梱の GitHub Actions（`cargo-zigbuild`）で **`armv7-unknown-linux-musleabihf`** の静的バイナリをクラウドビルド。
3. **FAT32 USB** とマーカーファイル `cmu150-rust.enable` で並列テスト（USB を抜くか終了ボタンで純正画面へ復帰）。

---

## ローカル起動

```bash
npm install
npm run dev
```

本番ビルド：

```bash
npm run build
```

## ライセンス

Apache-2.0
