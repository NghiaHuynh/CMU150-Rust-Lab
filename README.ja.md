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

## PC へ何もインストールせずに `cmu150-mazda2-usb` Artifact を取得する手順

PC に Rust・Zig・Docker・WSL2 をインストールせずに、GitHub Actions 上で FAT32 USB 用の 3 ファイル入り Artifact を生成できます（本アプリの **Tạo gói Rust** で生成したパッケージを使用）。

1. **パッケージを取得**：**Tạo gói Rust** で 3 ステップを選択し、`create-cmu150-mazda2-rust.sh`（または `build-armv7.yml` 単体）をダウンロードします。
2. **GitHub リポジトリを作成しアップロード**：
   - 新規リポジトリ（Public / Private どちらでも可）の `main` ブランチへ `Cargo.toml`、`build.rs`、`.cargo/config.toml`、`ui/main.slint`、`src/main.rs`、`run-from-usb.sh`、`.github/workflows/build-armv7.yml` を配置します。
   - *注意：* ブラウザアップロードでは `.github/` 隠しフォルダが除外されることがあります。その場合は **Add file → Create new file** から `.github/workflows/build-armv7.yml` を直接作成してください。
3. **クラウドビルドを実行**：
   - **Actions** タブ → 左側の **Build ARMv7 Mazda 2 (CMU150)** → **Run workflow**（`main` ブランチ）を実行します。
   - ランナーが自動で `armv7-unknown-linux-musleabihf`、Zig（`mlugg/setup-zig@v2`）、`cargo-zigbuild`（`taiki-e/install-action@v2`）を導入して静的ビルドし、`file` で検証したうえで `dist-usb/` を梱包します。
4. **Artifact をダウンロード**：完了後、実行ログ下部の **Artifacts** から **`cmu150-mazda2-usb`**（`.zip`）をダウンロードします。
5. **展開して以下の 3 ファイルを FAT32 USB のルート直下へコピー**：
   - `cmu150-shell-musl` — 静的リンク済み 32-bit ARMv7 バイナリ
   - `run-from-usb.sh` — V850 ウォッチドッグ・純正バックカメラを維持する起動スクリプト
   - `cmu150-rust.enable` — 実行許可マーカー（空ファイル。抜けば純正へ復帰）
   - *（同梱の `LUA-CHON.txt` は選択内容の確認用メモです。）*

> **2018年式 Mazda 2（`OS 59.00.545 4A N`）の注意**：USB 自動実行は無効化されているため、起動には停車中（`P` レンジ）に 3.3V UART 経由で有効化した SSH からの実行が必要です。実行前に `/dev/fb0` のピクセル形式（`BGRA32` / `RGB565`）を確認してください。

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
