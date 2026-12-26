import type {
  AudioTrack,
  BootStage,
  BudgetConfig,
  FlashPathOption,
  HardwareBlock,
  RadioStation,
  StackNode,
} from '../types/cmu';

export const FLASH_PATHS: FlashPathOption[] = [
  {
    id: 'stock-full-replace',
    title: '1. Thay Bootloader & Kernel trên CMU150 gốc',
    targetScope: 'SPI-NOR · eMMC · BootROM HAB',
    status: 'blocked',
    statusLabel: 'Bị chặn',
    entryVector: 'Không khả dụng (USB bị vá / kẹp nạp bị từ chối)',
    displayPath: 'Chưa thể khởi chạy',
    brickRisk: 'Rất cao (treo BootROM)',
    summary:
      'Cầu chì NXP HAB đã ở trạng thái Closed nên BootROM từ chối mọi U-Boot hoặc kernel Rust không mang chữ ký OEM.',
  },
  {
    id: 'stock-linux-musl',
    title: '2. Giữ Linux 3.0.35 gốc, nạp Userspace Rust (musl tĩnh)',
    targetScope: 'Userspace (/data_persist hoặc chạy qua USB)',
    status: 'feasible',
    statusLabel: 'Khả thi',
    entryVector: 'UART 3.3V (bật SSH) → chép binary tĩnh',
    displayPath: 'Framebuffer /dev/fb0 hoặc Vivante GLES2 cũ',
    brickRisk: 'Trung bình (cần sao lưu & ưu tiên chạy từ USB)',
    summary:
      'Cách thực tế nhất trên chính đầu CMU150 OS 59.00.545 4A N. Liên kết tĩnh musl tránh lệch phiên bản glibc cũ của Linux 3.0.35.',
  },
  {
    id: 'devboard-open-hab',
    title: '3. Bo mạch dev i.MX6 mở khóa (HAB Open)',
    targetScope: 'Full-Stack Rust (Bootloader → Kernel → Slint)',
    status: 'hard',
    statusLabel: 'Thách thức cao',
    entryVector: 'Thẻ SD / UART / USB Serial Downloader',
    displayPath: 'DRM/KMS + Slint Software (dirty-rect)',
    brickRisk: 'Thấp (phục hồi dễ qua thẻ SD)',
    summary:
      'Phù hợp để phát triển kiến trúc Rust no_std toàn phần mà không sợ hỏng đầu nguyên bản, nhưng vẫn phải tự viết driver ngoại vi.',
  },
];

export const DEFAULT_BUDGET_CONFIG: BudgetConfig = {
  renderer: 'software_dirty_rect',
  doubleBuffer: true,
  mapCacheMb: 48,
  projectionBufferMb: 64,
  mediaAudioPoolMb: 32,
  serialDebugLog: true,
  enableV850Watchdog: true,
  enableWifiBtStack: true,
};

export const HARDWARE_SPECS = {
  model: 'Mazda Connect CMU150',
  firmware: 'OS 59.00.545 4A N',
  soc: 'NXP i.MX6 Dual (ARM Cortex-A9)',
  cpuClock: '~996 MHz · 2 nhân ARMv7-A',
  physicalRamMb: 1024,
  stockUsableRamMb: 764,
  display: '800 × 480 px (LCD RGB/LVDS)',
  gpu: 'Vivante GC2000 (3D) · GC355 / GC320 (2D)',
  mcu: 'Renesas V850 / RH850 (CAN & Nguồn)',
  wireless: 'TI WiLink WL18xx (Wi-Fi 2.4 GHz + BT)',
  storage: 'SPI-NOR (bootloader) + eMMC (hệ điều hành)',
  stockKernel: 'Linux 3.0.35 · Opera 12 (Presto HMI)',
};

export const RADIO_STATIONS: RadioStation[] = [
  { freq: '91.0', band: 'FM', name: 'VOV Giao thông', genre: 'Giao thông · Tin tức' },
  { freq: '99.9', band: 'FM', name: 'FM 99.9', genre: 'Âm nhạc tổng hợp' },
  { freq: '102.7', band: 'FM', name: 'VOV3 Âm nhạc', genre: 'Nhạc trẻ · Giải trí' },
  { freq: '657', band: 'AM', name: 'AM 657', genre: 'Thời sự toàn quốc' },
];

export const AUDIO_TRACKS: AudioTrack[] = [
  {
    id: 'trk-1',
    title: 'Đường đêm ven biển',
    artist: 'Minh Khôi',
    album: 'Phiên bản Đêm 2026',
    durationSec: 234,
  },
  {
    id: 'trk-2',
    title: 'Ánh đèn đỏ qua hầm',
    artist: 'Hoàng Lan',
    album: 'Hành trình phía Nam',
    durationSec: 198,
  },
  {
    id: 'trk-3',
    title: 'Nhịp máy cuối thu',
    artist: 'Duy Trần Quartet',
    album: 'Không gian cabin',
    durationSec: 276,
  },
];

export const FUEL_ECONOMY_BARS = [
  { label: 'T-5', value: 7.4 },
  { label: 'T-4', value: 6.8 },
  { label: 'T-3', value: 8.1 },
  { label: 'T-2', value: 6.3 },
  { label: 'T-1', value: 6.1 },
  { label: 'Hiện tại', value: 5.9 },
];

export const STACK_NODES: StackNode[] = [
  {
    id: 'boot-hab',
    layer: 1,
    layerLabel: 'Tầng 1 · BootROM & Bootloader',
    title: 'NXP HAB & SPI-NOR Bootloader',
    subtitle: 'Xác thực chữ ký phần cứng & khởi tạo DDR3',
    hardwareBus: 'SPI-NOR · BootROM · HABv4',
    crates: ['no_std', 'armv7a-none-eabihf', 'cortex-a'],
    ramEstimateMb: 2,
    bootMs: 180,
    status: 'blocked',
    statusLabel: 'Bị chặn bởi phần cứng',
    summary:
      'BootROM của i.MX6 kiểm tra chữ ký CSF/SRK trước khi cho phép chạy bootloader. Từ OS 59.00.502/59.00.545, lỗ hổng USB gốc đã bị vá nên không thể nạp thẳng bootloader Rust chưa ký lên CMU150 nguyên bản.',
    risks: [
      'Cầu chì eFuse khóa khóa công khai OEM (HAB closed mode)',
      'Ghi sai vùng SPI-NOR có thể gây brick vĩnh viễn cần máy nạp ngoài',
      'Cần bảng định thời DDR3 (DCD) chính xác cho chip RAM trên bo mạch',
    ],
    fileHint: 'crates/cmu-boot/src/main.rs',
    codeSample: `#![no_std]
#![no_main]

use core::panic::PanicInfo;

const UART1_TX: *mut u32 = 0x0202_0040 as *mut u32;
const KERNEL_ENTRY: usize = 0x1080_0000;

#[no_mangle]
pub extern "C" fn rust_boot_entry() -> ! {
    // Sau khi BootROM/DCD đã khởi tạo DDR3 1GB
    uart_write_str("cmu-boot: kiem tra anh kernel...\\n");
    let crc_ok = verify_ed25519_image(KERNEL_ENTRY);
    if !crc_ok {
        uart_write_str("LOI: Chu ky kernel khong hop le\\n");
        halt_loop();
    }
    let jump: extern "C" fn() -> ! = unsafe {
        core::mem::transmute(KERNEL_ENTRY)
    };
    jump()
}`,
  },
  {
    id: 'boot-loader',
    layer: 1,
    layerLabel: 'Tầng 1 · BootROM & Bootloader',
    title: 'Rust Secondary Bootloader',
    subtitle: 'Tải Kernel từ eMMC, setup MMU tạm & DTB',
    hardwareBus: 'uSDHC (eMMC) · UART1',
    crates: ['tock-registers', 'embedded-hal', 'ed25519-dalek'],
    ramEstimateMb: 4,
    bootMs: 240,
    status: 'hard',
    statusLabel: 'Thách thức cao',
    summary:
      'Viết được trọn vẹn bằng Rust no_std cho bo phát triển i.MX6 mở khóa. Đọc phân vùng kernel từ eMMC, kiểm tra ảnh dự phòng A/B và bàn giao địa chỉ bộ nhớ cùng cấu trúc phần cứng cho kernel.',
    risks: [
      'Cần khởi tạo clock CCM/PLL chuẩn để đạt tốc độ eMMC tối đa',
      'Cơ chế rollback A/B bắt buộc phải phối hợp với watchdog của V850',
    ],
    fileHint: 'crates/cmu-boot/src/emmc.rs',
    codeSample: `pub struct EmmcBootSlot {
    pub sector_start: u32,
    pub length_bytes: u32,
    pub active: bool,
}

pub fn select_active_slot(a: &EmmcBootSlot, b: &EmmcBootSlot) -> &'static EmmcBootSlot {
    // Uu tien slot active, fallback neu dem loi vuot nguong
    if a.active {
        unsafe { core::mem::transmute(a) }
    } else {
        unsafe { core::mem::transmute(b) }
    }
}`,
  },
  {
    id: 'kernel-core',
    layer: 2,
    layerLabel: 'Tầng 2 · Kernel Rust ARMv7',
    title: 'Microkernel / Scheduler Cortex-A9',
    subtitle: 'MMU phân trang, GIC ngắt & IPC ring-buffer',
    hardwareBus: 'ARMv7-A MMU · GICv1 · MPCore Timer',
    crates: ['no_std', 'spin', 'bitflags', 'heapless'],
    ramEstimateMb: 24,
    bootMs: 310,
    status: 'hard',
    statusLabel: 'Thách thức cao',
    summary:
      'Quản lý 2 nhân Cortex-A9, bảng trang MMU cho ~764 MB RAM khả dụng, phân bổ bộ nhớ an toàn và kênh IPC không khóa giữa dịch vụ Camera lùi, CAN V850 và giao diện Slint.',
    risks: [
      'Phải tự viết toàn bộ lớp SMP spinup cho nhân CPU thứ 2',
      'Xử lý cache coherency (L1/L2 PL310) rất dễ gây lỗi DMA âm thầm',
      'Khối lượng kiểm thử lớn để đạt độ ổn định nhiệt độ ô tô',
    ],
    fileHint: 'crates/cmu-kernel/src/main.rs',
    codeSample: `#![no_std]
#![no_main]

#[no_mangle]
pub extern "C" fn kernel_main() -> ! {
    arch::gic::init_distributor();
    arch::mmu::map_ddr3_764mb();
    ipc::init_lockfree_rings();
    drivers::ipu::init_lvds_800x480();
    drivers::v850_uart::spawn_can_rx();
    // Ban giao frame dau tien cho Slint DRM shim
    scheduler::run_forever()
}`,
  },
  {
    id: 'kernel-drivers',
    layer: 2,
    layerLabel: 'Tầng 2 · Kernel Rust ARMv7',
    title: 'Driver Hiển thị, Âm thanh & Camera',
    subtitle: 'IPU/LVDS 800×480, I2S/DMA, CSI & DRM Shim',
    hardwareBus: 'i.MX6 IPUv3 · SSI/I2S · CSI · LVDS',
    crates: ['volatile-register', 'embedded-dma', 'rgb'],
    ramEstimateMb: 28,
    bootMs: 260,
    status: 'hard',
    statusLabel: 'Thách thức cao',
    summary:
      'Cung cấp giao diện tương thích DRM/KMS tối giản để Slint xuất thẳng pixel 800×480 mà không cần Wayland hay X11. Camera lùi dùng đường dẫn trực tiếp IPU/CSI để đảm bảo độ trễ thấp khi gài số R.',
    risks: [
      'Chưa có driver Vivante GC2000 hoàn chỉnh viết bằng Rust thuần',
      'IPUv3 của i.MX6 có tài liệu phức tạp, dễ lệch timing LVDS gây sọc hình',
    ],
    fileHint: 'crates/cmu-kernel/src/drm_shim.rs',
    codeSample: `pub const WIDTH: usize = 800;
pub const HEIGHT: usize = 480;

pub struct DrmDumbFb {
    pub front: &'static mut [u32; WIDTH * HEIGHT],
    pub back: &'static mut [u32; WIDTH * HEIGHT],
}

impl DrmDumbFb {
    pub fn flip_dirty_rect(&mut self, x: usize, y: usize, w: usize, h: usize) {
        for row in y..(y + h).min(HEIGHT) {
            let offset = row * WIDTH + x;
            let end = (offset + w).min(row * WIDTH + WIDTH);
            self.front[offset..end].copy_from_slice(&self.back[offset..end]);
        }
    }
}`,
  },
  {
    id: 'service-can',
    layer: 3,
    layerLabel: 'Tầng 3 · Dịch vụ Hệ thống',
    title: 'V850 CAN Daemon & Power FSM',
    subtitle: 'Giải mã núm xoay HMI, số lùi R & điện áp xe',
    hardwareBus: 'UART (i.MX6 ↔ Renesas V850)',
    crates: ['heapless', 'crc', 'zerocopy'],
    ramEstimateMb: 8,
    bootMs: 140,
    status: 'feasible',
    statusLabel: 'Khả thi',
    summary:
      'Nhận khung dữ liệu nối tiếp từ chip phụ Renesas V850 (xử lý trạng thái đánh lửa ACC, tín hiệu số R, góc lái vô-lăng và sự kiện núm xoay HMI Commander). Phản hồi watchdog định kỳ để không bị tắt nguồn.',
    risks: [
      'Cần đối chiếu chính xác định dạng frame và mã CRC của firmware V850 gốc',
      'Mất nhịp watchdog sẽ khiến V850 cưỡng chế khởi động lại toàn bộ CMU',
    ],
    fileHint: 'crates/cmu-services/src/can_v850.rs',
    codeSample: `#[derive(Debug, Clone, Copy)]
pub enum HmiEvent {
    RotaryDelta(i8),
    KnobPress,
    Tilt(Direction),
    GearChanged(Gear),
    SteeringAngleDeg(i16),
}

pub fn decode_v850_packet(frame: &[u8]) -> Option<HmiEvent> {
    if frame.len() < 4 || frame[0] != 0xAA { return None; }
    match frame[1] {
        0x11 => Some(HmiEvent::RotaryDelta(frame[2] as i8)),
        0x22 => Some(HmiEvent::GearChanged(Gear::from_u8(frame[2]))),
        _ => None,
    }
}`,
  },
  {
    id: 'service-wireless',
    layer: 3,
    layerLabel: 'Tầng 3 · Dịch vụ Hệ thống',
    title: 'Audio Mixer, BT HFP/A2DP & USB Projection',
    subtitle: 'TI WL18xx SDIO, AOA 2.0 & iAP2/MFi CarPlay',
    hardwareBus: 'SDIO · USB OTG · I2S',
    crates: ['smoltcp', 'embassy-time', 'nusb'],
    ramEstimateMb: 42,
    bootMs: 420,
    status: 'blocked',
    statusLabel: 'Rào cản giao thức',
    summary:
      'Bluetooth HFP/A2DP trên WL18xx đòi hỏi nạp firmware nhị phân TI và stack giao thức lớn. Android Auto có dây khả thi qua giao thức AOA 2.0, nhưng Apple CarPlay bắt buộc chip xác thực phần cứng MFi và chứng chỉ Apple.',
    risks: [
      'Không có mã nguồn mở Rust đầy đủ cho TI WL18xx Wi-Fi/BT firmware loader',
      'Apple CarPlay yêu cầu khóa MFi (trên CMU150 đời đầu chưa gắn sẵn USB Hub CarPlay)',
    ],
    fileHint: 'crates/cmu-services/src/projection.rs',
    codeSample: `pub enum ProjectionState {
    Disconnected,
    UsbEnumerating,
    AoaHandshake,
    StreamingH264 { width: u16, height: u16, fps: u8 },
    BlockedMissingMfi,
}

pub fn start_handshake(is_ios: bool, has_mfi_hub: bool) -> ProjectionState {
    if is_ios && !has_mfi_hub {
        return ProjectionState::BlockedMissingMfi;
    }
    ProjectionState::AoaHandshake
}`,
  },
  {
    id: 'ui-slint',
    layer: 4,
    layerLabel: 'Tầng 4 · Userspace & Slint UI',
    title: 'Giao diện Slint (DRM/KMS Software)',
    subtitle: 'Menu chính Mazda, 5 phân hệ & vùng vẽ dirty-rect',
    hardwareBus: 'DRM/KMS Dumb Buffer · evdev / HMI IPC',
    crates: ['slint', 'i-slint-renderer-software', 'tiny-skia'],
    ramEstimateMb: 38,
    bootMs: 280,
    status: 'feasible',
    statusLabel: 'Khả thi',
    summary:
      'Slint hỗ trợ biên dịch thẳng sang mã Rust tĩnh và cung cấp Software Renderer vẽ theo vùng thay đổi (dirty-rect). Ở độ phân giải 800×480, CPU dual-core Cortex-A9 duy trì khung hình mượt mà không phụ thuộc driver GPU Vivante.',
    risks: [
      'Tránh lạm dụng hiệu ứng blur/gradient toàn màn hình khi chạy CPU renderer',
      'Cần giới hạn tốc độ làm tươi video/bản đồ hợp lý để tránh chiếm 100% CPU',
    ],
    fileHint: 'crates/cmu-ui/ui/main.slint',
    codeSample: `export component CmuShell inherits Window {
    width: 800px;
    height: 480px;
    background: #0B0E14;
    in-out property <int> focus_index: 0;
    in-out property <bool> reverse_gear: false;

    if reverse_gear : ReverseCameraOverlay {
        width: 800px; height: 480px;
    }
    if !reverse_gear : MazdaArcMenu {
        selected: focus_index;
    }
}`,
  },
];

export const HARDWARE_MATRIX: HardwareBlock[] = [
  {
    id: 'hab',
    name: 'HAB Secure Boot',
    chipset: 'NXP i.MX6 BootROM',
    interfaceBus: 'eFuse / SPI-NOR',
    fullRustStatus: 'blocked',
    fullRustLabel: 'Bị chặn',
    fullRustNote: 'Không thể chạy bootloader Rust chưa ký trên CMU150 nguyên bản.',
    hybridStatus: 'hard',
    hybridLabel: 'Thách thức cao',
    hybridNote: 'Giữ nguyên U-Boot/kernel gốc hoặc cần đường truy cập root qua UART.',
    fw59Blocker: 'OS 59.00.545 vá lỗi USB thực thi script; HAB kiểm tra chữ ký nghiêm ngặt.',
    mitigation: 'Phát triển trên bo mạch dev i.MX6 mở khóa trước khi đánh giá phần cứng xe.',
  },
  {
    id: 'cpu',
    name: 'Vi xử lý & Bộ nhớ',
    chipset: 'i.MX6 Dual Cortex-A9 · 1 GB DDR3',
    interfaceBus: 'ARMv7-A · AXI · ~764 MB khả dụng',
    fullRustStatus: 'feasible',
    fullRustLabel: 'Khả thi',
    fullRustNote: 'Rust hỗ trợ tốt target armv7a-none-eabihf và cấp phát bộ nhớ an toàn.',
    hybridStatus: 'feasible',
    hybridLabel: 'Khả thi',
    hybridNote: 'Chạy binary Rust ARMv7 chuẩn (armv7-unknown-linux-gnueabihf) rất mượt.',
    fw59Blocker: 'Không có rào cản kiến trúc lệnh CPU.',
    mitigation: 'Bật LTO và opt-level = "z" hoặc "s" để tối ưu footprint trong 764 MB.',
  },
  {
    id: 'gpu',
    name: 'Đồ họa 2D/3D (GPU)',
    chipset: 'Vivante GC2000 · GC355 / GC320',
    interfaceBus: 'OpenGL ES 2.0 / OpenVG 1.1',
    fullRustStatus: 'hard',
    fullRustLabel: 'Thách thức cao',
    fullRustNote: 'Không có driver Rust thuần; phải fallback CPU software renderer cho Slint.',
    hybridStatus: 'feasible',
    hybridLabel: 'Khả thi',
    hybridNote: 'Linux mainline hỗ trợ Etnaviv mở hoặc tận dụng thư viện libGAL/GLES gốc.',
    fw59Blocker: 'Không hỗ trợ Vulkan phần cứng cho WGPU/FemtoVG hiện đại.',
    mitigation: 'Dùng Slint renderer-software với cơ chế dirty-rect tối ưu ở 800×480.',
  },
  {
    id: 'display',
    name: 'Màn hình 800×480',
    chipset: 'LCD RGB / LVDS Panel',
    interfaceBus: 'i.MX6 IPUv3 / DRM-KMS',
    fullRustStatus: 'hard',
    fullRustLabel: 'Thách thức cao',
    fullRustNote: 'Cần tự khởi tạo thanh ghi IPUv3, timing LVDS và đèn nền PWM.',
    hybridStatus: 'feasible',
    hybridLabel: 'Khả thi',
    hybridNote: 'Slint backend-linuxkms xuất thẳng ra /dev/dri/card0 hoặc framebuffer.',
    fw59Blocker: 'Khác biệt nhỏ về panel timing giữa các đời màn hình Mazda.',
    mitigation: 'Sao lưu bảng timing LVDS từ device tree gốc trước khi thử nghiệm.',
  },
  {
    id: 'v850',
    name: 'MCU phụ CAN & Nguồn',
    chipset: 'Renesas V850 / RH850',
    interfaceBus: 'UART nối tiếp nội bộ',
    fullRustStatus: 'feasible',
    fullRustLabel: 'Khả thi',
    fullRustNote: 'Chỉ cần giao tiếp nối tiếp và giải mã frame CAN / núm xoay HMI.',
    hybridStatus: 'feasible',
    hybridLabel: 'Khả thi',
    hybridNote: 'Viết daemon Rust đọc /dev/ttymxc* nhẹ hơn nhiều so với process C++/JCI.',
    fw59Blocker: 'Yêu cầu giữ nhịp watchdog đều đặn để V850 không tự reset CMU.',
    mitigation: 'Tách riêng tác vụ watchdog thời gian thực có độ ưu tiên cao nhất.',
  },
  {
    id: 'storage',
    name: 'Bộ nhớ lưu trữ',
    chipset: 'SPI-NOR + eMMC',
    interfaceBus: 'eCSPI · uSDHC',
    fullRustStatus: 'hard',
    fullRustLabel: 'Thách thức cao',
    fullRustNote: 'Phải viết driver uSDHC, DMA và hệ thống tệp chịu lỗi mất nguồn đột ngột.',
    hybridStatus: 'feasible',
    hybridLabel: 'Khả thi',
    hybridNote: 'Tận dụng phân vùng ext4 / read-only squashfs ổn định của Linux.',
    fw59Blocker: 'Phân vùng gốc relfs chỉ đọc; ghi trực tiếp có nguy cơ lỗi khởi động.',
    mitigation: 'Giữ rootfs chỉ đọc, tách dữ liệu người dùng và bản đồ ra phân vùng riêng.',
  },
  {
    id: 'audio',
    name: 'Âm thanh & Radio',
    chipset: 'DSP Audio · AM/FM Tuner',
    interfaceBus: 'I2S/SSI · I2C control',
    fullRustStatus: 'hard',
    fullRustLabel: 'Thách thức cao',
    fullRustNote: 'Cần reverse-engineer chuỗi khởi tạo DSP âm thanh và chuyển nguồn loa.',
    hybridStatus: 'feasible',
    hybridLabel: 'Khả thi',
    hybridNote: 'Dùng ALSA / PipeWire từ Rust để điều khiển luồng âm lượng và cân bằng.',
    fw59Blocker: 'Kênh âm cảnh báo (chime) và giọng nói điều hướng trộn qua phần cứng.',
    mitigation: 'Ánh xạ rõ ma trận định tuyến âm thanh (Radio, BT, HFP, AA/CP).',
  },
  {
    id: 'wireless',
    name: 'Wi-Fi & Bluetooth',
    chipset: 'TI WiLink WL18xx (2.4 GHz + BT)',
    interfaceBus: 'SDIO · UART HCI',
    fullRustStatus: 'blocked',
    fullRustLabel: 'Bị chặn',
    fullRustNote: 'Chưa có driver SDIO WL18xx và stack BT HFP/A2DP hoàn chỉnh bằng no_std Rust.',
    hybridStatus: 'feasible',
    hybridLabel: 'Khả thi',
    hybridNote: 'Tận dụng driver kernel wl18xx, BlueZ và điều khiển bằng D-Bus trong Rust.',
    fw59Blocker: 'Phần cứng không có băng tần 5 GHz (chỉ hỗ trợ 802.11b/g/n 2.4 GHz).',
    mitigation: 'Kết nối CarPlay/Android Auto ổn định nhất thông qua dây USB thay vì Wi-Fi.',
  },
  {
    id: 'camera',
    name: 'Camera lùi',
    chipset: 'Tín hiệu video analog (CVBS/NTSC)',
    interfaceBus: 'Video Decoder → i.MX6 CSI/IPU',
    fullRustStatus: 'hard',
    fullRustLabel: 'Thách thức cao',
    fullRustNote: 'Cần cấu hình chip giải mã video + IPU capture trực tiếp khi nhận số R.',
    hybridStatus: 'feasible',
    hybridLabel: 'Khả thi',
    hybridNote: 'Đọc luồng V4L2 từ Rust và chèn lớp SVG vạch đánh lái động trên Slint.',
    fw59Blocker: 'Luật an toàn xe yêu cầu hiển thị camera lùi cực nhanh (< 1–2s).',
    mitigation: 'Ưu tiên đường ống overlay phần cứng độc lập với tiến trình giải trí.',
  },
  {
    id: 'projection',
    name: 'Android Auto / CarPlay',
    chipset: 'USB OTG + MFi (chỉ bản nâng cấp)',
    interfaceBus: 'USB AOA 2.0 · iAP2 / H.264',
    fullRustStatus: 'blocked',
    fullRustLabel: 'Rào cản lớn',
    fullRustNote: 'Phải tự viết USB host, giải mã H.264 và thiếu chip xác thực Apple MFi.',
    hybridStatus: 'hard',
    hybridLabel: 'Thách thức cao',
    hybridNote: 'Android Auto khả thi qua libusb/VPU; CarPlay cần thay USB hub hỗ trợ MFi.',
    fw59Blocker: 'CMU150 nguyên bản đời cũ không có hub CarPlay/MFi và không có 5 GHz.',
    mitigation: 'Tách module AA/CarPlay riêng, hỗ trợ chạy Android Auto có dây trước.',
  },
];

export function calculateBudget(config: BudgetConfig) {
  const hardwareCarveoutMb =
    config.renderer === 'etnaviv_gles2' ? 248 : 196; // Reserve less GPU/CMA in software mode vs stock 260MB
  const usableRamMb = HARDWARE_SPECS.physicalRamMb - hardwareCarveoutMb;

  const bootloaderHandoffMb = 6;
  const kernelCoreMb = 28 + (config.serialDebugLog ? 6 : 0);
  const framebufferMb = config.doubleBuffer ? 4 : 2; // 800x480x4 bytes ≈ 1.5MB each
  const slintRuntimeMb =
    config.renderer === 'etnaviv_gles2' ? 68 : 34;
  const v850CanMb = config.enableV850Watchdog ? 10 : 6;
  const wirelessMb = config.enableWifiBtStack ? 46 : 0;

  const rustUsedMb =
    bootloaderHandoffMb +
    kernelCoreMb +
    framebufferMb +
    slintRuntimeMb +
    v850CanMb +
    wirelessMb +
    config.mediaAudioPoolMb +
    config.mapCacheMb +
    config.projectionBufferMb;

  const freeRamMb = Math.max(0, usableRamMb - rustUsedMb);
  const isOverBudget = rustUsedMb > usableRamMb;

  const bootStages: BootStage[] = [
    {
      id: 'rom',
      label: 'BootROM & HAB',
      subsystem: 'Kiểm tra chữ ký SPI-NOR',
      startMs: 0,
      durationMs: 180,
      detail: 'Khởi động phần cứng i.MX6 và xác thực chữ ký bootloader.',
    },
    {
      id: 'boot',
      label: 'Rust Bootloader',
      subsystem: 'DDR3 · Nạp ảnh eMMC',
      startMs: 180,
      durationMs: config.serialDebugLog ? 260 : 210,
      detail: 'Nạp kernel ARMv7 từ phân vùng A/B và bàn giao địa chỉ RAM.',
    },
    {
      id: 'kernel',
      label: 'Rust Kernel & IPU',
      subsystem: 'MMU · LVDS 800×480',
      startMs: 180 + (config.serialDebugLog ? 260 : 210),
      durationMs: config.renderer === 'etnaviv_gles2' ? 540 : 310,
      detail:
        config.renderer === 'etnaviv_gles2'
          ? 'Khởi tạo GPU Vivante/Etnaviv và bộ đệm CMA.'
          : 'Mở khung hình dumb-buffer 800×480 trực tiếp trên IPU.',
    },
    {
      id: 'v850',
      label: 'V850 Handshake',
      subsystem: 'CAN & Nguồn xe',
      startMs:
        180 +
        (config.serialDebugLog ? 260 : 210) +
        (config.renderer === 'etnaviv_gles2' ? 540 : 310),
      durationMs: config.enableV850Watchdog ? 160 : 90,
      detail: 'Đọc trạng thái số P/R/D, núm xoay HMI và phản hồi watchdog.',
    },
    {
      id: 'slint',
      label: 'Khung hình Slint đầu',
      subsystem: 'DRM/KMS First Frame',
      startMs:
        180 +
        (config.serialDebugLog ? 260 : 210) +
        (config.renderer === 'etnaviv_gles2' ? 540 : 310) +
        (config.enableV850Watchdog ? 160 : 90),
      durationMs: config.renderer === 'etnaviv_gles2' ? 320 : 230,
      detail: 'Vẽ giao diện chính Mazda 800×480 và sẵn sàng thao tác.',
    },
  ];

  const lastStage = bootStages[bootStages.length - 1];
  const totalBootMs = lastStage.startMs + lastStage.durationMs;
  const stockBootMs = 14800; // Reference typical cold boot time of Opera/Linux CMU150

  return {
    hardwareCarveoutMb,
    usableRamMb,
    rustUsedMb,
    freeRamMb,
    isOverBudget,
    totalBootMs,
    stockBootMs,
    segments: [
      { key: 'carveout', label: 'Phần cứng / CMA cố định', mb: hardwareCarveoutMb, color: '#334155' },
      { key: 'kernel', label: 'Bootloader & Kernel Rust', mb: bootloaderHandoffMb + kernelCoreMb, color: '#6366F1' },
      { key: 'fb', label: 'Framebuffer 800×480', mb: framebufferMb, color: '#0EA5E9' },
      { key: 'slint', label: 'Slint UI Runtime', mb: slintRuntimeMb, color: '#E11D48' },
      { key: 'can', label: 'V850 / CAN & Audio', mb: v850CanMb + config.mediaAudioPoolMb, color: '#10B981' },
      { key: 'wireless', label: 'Wi-Fi/BT WL18xx', mb: wirelessMb, color: '#F59E0B' },
      { key: 'map', label: 'Bộ đệm bản đồ & AA/CP', mb: config.mapCacheMb + config.projectionBufferMb, color: '#8B5CF6' },
      { key: 'free', label: 'RAM trống dự phòng', mb: freeRamMb, color: '#1E293B' },
    ],
    bootStages,
  };
}
