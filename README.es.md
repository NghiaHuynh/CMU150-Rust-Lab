# CMU150 Rust Lab

[English](README.md) · [Tiếng Việt](README.vi.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Español](README.es.md)

**Simulador HMI interactivo 800×480** y **mesa de arquitectura Rust** para **Mazda Connect CMU150 (OS 59.00.545 4A N)** — NXP i.MX6 Dual Cortex-A9 (ARMv7), 1 GB DDR3 (~764 MB utilizables), Vivante GC2000/GC355, MCU auxiliar Renesas V850 y TI WiLink WL18xx.

---

## Configuración About para GitHub

- **Description**: `Interactive 800×480 HMI simulator, Rust/Slint architecture workbench, and GitHub Actions ARMv7 static musl builder for Mazda Connect CMU150 (OS 59.00.545 4A N).`
- **Topics**: `mazda-connect`, `cmu150`, `rust`, `slint`, `imx6`, `armv7`, `musl`, `automotive-hmi`, `drm-kms`, `github-actions`

---

## Funciones principales

- **Simulador HMI 800×480 y mando giratorio**: Menú radial Mazda, radio FM/AM/Bluetooth A2DP y llamadas HFP, cámara trasera con líneas dinámicas CAN, vista previa cableada de Android Auto / CarPlay, mapa vectorial sin conexión, telemetría del vehículo y visualizador *dirty-rect* de Slint.
- **Arquitectura Rust de 4 capas**: BootROM/HAB → Bootloader `no_std` → Kernel ARMv7 → Slint DRM/KMS y servicios con fragmentos de código copiables.
- **Presupuesto de 1 GB RAM y arranque**: Comparación dinámica entre `Slint Software (dirty-rect)` y `GPU Etnaviv/GLES2`.
- **Matriz de viabilidad y rutas de carga**: Contraste directo entre **reescritura total en Rust** y **Linux 3.0.35 + espacio de usuario en Rust**.
- **Asistente de 4 pasos y GitHub Actions**: Genera el proyecto y `.github/workflows/build-armv7.yml` listo para compilar binarios estáticos ARMv7 con `cargo-zigbuild` en la nube.

---

## Realidad del hardware (`OS 59.00.545 4A N`)

> Las unidades comerciales CMU150 tienen **NXP HAB (High Assurance Boot) en modo Closed**, por lo que **no es posible arrancar bootloaders o kernels Rust sin firma OEM** en la placa original.

Ruta práctica en un **Mazda 2 2018 / CMU150**:
1. Conservar **U-Boot, kernel Linux 3.0.35, watchdog Renesas V850 y la cámara trasera original**.
2. Compilar un binario estático **`armv7-unknown-linux-musleabihf`** usando GitHub Actions (`cargo-zigbuild`).
3. Ejecutarlo en paralelo desde un **USB FAT32** con el archivo testigo `cmu150-rust.enable` (al retirar el USB vuelve al sistema original).

---

## Cómo generar el artifact `cmu150-mazda2-usb` sin instalar nada en tu PC

No necesitas instalar Rust, Zig, Docker ni WSL2 en tu ordenador. Con el paquete generado por **Tạo gói Rust** en esta aplicación puedes compilar en la nube con GitHub Actions:

1. **Genera el paquete**: Abre **Tạo gói Rust**, elige tus 3 pasos y descarga `create-cmu150-mazda2-rust.sh` (o solo `build-armv7.yml`).
2. **Crea un repositorio en GitHub y sube los archivos**:
   - Sube a la rama `main`: `Cargo.toml`, `build.rs`, `.cargo/config.toml`, `ui/main.slint`, `src/main.rs`, `run-from-usb.sh` y `.github/workflows/build-armv7.yml`.
   - *Consejo:* La subida web de GitHub a veces omite la carpeta oculta `.github/`. Si ocurre, usa **Add file → Create new file** con la ruta exacta `.github/workflows/build-armv7.yml`.
3. **Ejecuta el build en la nube**:
   - Ve a la pestaña **Actions** → selecciona **Build ARMv7 Mazda 2 (CMU150)** → pulsa **Run workflow** (rama `main`).
   - El servidor Linux gratuito instalará automáticamente `armv7-unknown-linux-musleabihf`, Zig (`mlugg/setup-zig@v2`) y `cargo-zigbuild` (`taiki-e/install-action@v2`), compilará de forma estática, verificará con `file` y empaquetará `dist-usb/`.
4. **Descarga el artifact**: Cuando termine en verde, baja a **Artifacts** y descarga **`cmu150-mazda2-usb`** (`.zip`).
5. **Descomprime y copia los 3 archivos directamente a la raíz de un USB FAT32**:
   - `cmu150-shell-musl` — binario estático ARMv7 de 32 bits
   - `run-from-usb.sh` — lanzador seguro en paralelo (conserva el watchdog V850 y la cámara trasera)
   - `cmu150-rust.enable` — archivo vacío de activación (al retirar el USB vuelve al sistema original)
   - *(`LUA-CHON.txt` se incluye solo como resumen de tus opciones.)*

> **Nota para Mazda 2 2018 (`OS 59.00.545 4A N`)**: Como la ejecución automática por USB está bloqueada, lanzar `run-from-usb.sh` sigue requiriendo acceso SSH (activado por UART 3.3V) con el vehículo estacionado en `P`. Confirma el formato de píxeles de `/dev/fb0` (`BGRA32` o `RGB565`).

---

## Ejecución local

```bash
npm install
npm run dev
```

Compilación de producción:

```bash
npm run build
```

## Licencia

Apache-2.0
