import React, { useEffect, useRef, useState } from 'react';
import {
  Bluetooth,
  Car,
  Compass,
  Map as MapIcon,
  Music,
  Phone,
  PhoneOff,
  Play,
  Pause,
  Radio,
  Settings,
  SkipBack,
  SkipForward,
  Smartphone,
  Video,
  Volume2,
  VolumeX,
  Wifi,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import {
  AUDIO_TRACKS,
  FUEL_ECONOMY_BARS,
  RADIO_STATIONS,
} from '../data/cmuKnowledge';
import type {
  AudioSource,
  BootStage,
  DirtyRectBox,
  HmiScreen,
  HmiState,
  ProjectionProtocol,
  VehicleSettings,
  VehicleTelemetry,
} from '../types/cmu';

const REVERSE_CAMERA_IMG = '/src/assets/images/reverse_camera_rear_view_1798257854863.jpg';
const ALBUM_COVER_IMG = '/src/assets/images/album_cover_midnight_drive_1798257856038.jpg';

export const HOME_MENU_ITEMS: Array<{
  id: HmiScreen;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'entertainment', label: 'Giải trí', subtitle: 'FM · AM · BT', icon: Music },
  { id: 'projection', label: 'Kết nối', subtitle: 'AA · CarPlay', icon: Smartphone },
  { id: 'map', label: 'Bản đồ', subtitle: 'Ngoại tuyến', icon: MapIcon },
  { id: 'camera', label: 'Camera lùi', subtitle: 'CAN · Cảm biến', icon: Video },
  { id: 'vehicle', label: 'Xe & Hệ thống', subtitle: 'Nhiên liệu · Cài đặt', icon: Car },
];

interface Screen800x480Props {
  hmi: HmiState;
  telemetry: VehicleTelemetry;
  dirtyRects: DirtyRectBox[];
  bootActive: boolean;
  bootStageIndex: number;
  bootStages: BootStage[];
  bootElapsedMs: number;
  onSkipBoot: () => void;
  onSelectScreen: (screen: HmiScreen) => void;
  onChangeFocus: (index: number) => void;
  onSetAudioSource: (source: AudioSource) => void;
  onStepStation: (delta: number) => void;
  onTogglePlay: () => void;
  onStepTrack: (delta: number) => void;
  onTriggerIncomingCall: () => void;
  onAnswerCall: () => void;
  onEndCall: () => void;
  onSetProjectionProtocol: (protocol: ProjectionProtocol) => void;
  onConnectProjection: () => void;
  onDisconnectProjection: () => void;
  onMapZoom: (delta: number) => void;
  onMapPan: (dx: number, dy: number) => void;
  onUpdateSettings: (patch: Partial<VehicleSettings>) => void;
  onBack: () => void;
}

function formatSeconds(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const Screen800x480: React.FC<Screen800x480Props> = ({
  hmi,
  telemetry,
  dirtyRects,
  bootActive,
  bootStageIndex,
  bootStages,
  bootElapsedMs,
  onSkipBoot,
  onSelectScreen,
  onChangeFocus,
  onSetAudioSource,
  onStepStation,
  onTogglePlay,
  onStepTrack,
  onTriggerIncomingCall,
  onAnswerCall,
  onEndCall,
  onSetProjectionProtocol,
  onConnectProjection,
  onDisconnectProjection,
  onMapZoom,
  onMapPan,
  onUpdateSettings,
  onBack,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [camImgError, setCamImgError] = useState(false);
  const [albumImgError, setAlbumImgError] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const updateScale = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setScale(Math.min(1, w / 800));
      }
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isNight = hmi.settings.autoThemeWithLights ? telemetry.headlightsOn : true;
  const activeStation = RADIO_STATIONS[hmi.stationIndex] ?? RADIO_STATIONS[0];
  const activeTrack = AUDIO_TRACKS[hmi.trackIndex] ?? AUDIO_TRACKS[0];
  const now = new Date();
  const clockStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  // Compute dynamic steering guideline SVG paths based on steeringAngleDeg (-35..+35)
  const curveShift = telemetry.steeringAngleDeg * 4.2;
  const leftNearX = 160;
  const rightNearX = 640;
  const leftFarX = 290 + curveShift;
  const rightFarX = 510 + curveShift;
  const ctrlLeftX = 225 + curveShift * 0.42;
  const ctrlRightX = 575 + curveShift * 0.42;

  const surfaceBg = isNight ? 'bg-[#090C12] text-[#F1F5F9]' : 'bg-[#F1F5F9] text-[#0F172A]';
  const topBarBg = isNight
    ? 'bg-[#0F141E]/95 border-[#1E293B] text-[#E2E8F0]'
    : 'bg-[#E2E8F0]/95 border-[#CBD5E1] text-[#0F172A]';
  const cardBg = isNight
    ? 'bg-[#121824] border-[#1F2937]'
    : 'bg-white border-[#CBD5E1]';
  const mutedText = isNight ? 'text-[#94A3B8]' : 'text-[#475569]';

  return (
    <div ref={wrapperRef} className="w-full">
      <div
        className="relative mx-auto overflow-hidden rounded-xl border border-[#263142] bg-[#05070B] shadow-2xl"
        style={{
          width: 800 * scale,
          height: 480 * scale,
        }}
      >
        <div
          className={`relative w-[800px] h-[480px] origin-top-left select-none overflow-hidden transition-colors duration-200 ${surfaceBg}`}
          style={{
            transform: `scale(${scale})`,
            filter: `brightness(${Math.max(0.45, hmi.settings.hudBrightness / 100)})`,
          }}
        >
          {/* Ambient automotive background horizon on Home */}
          {hmi.screen === 'home' && isNight && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 90% 60% at 50% 108%, rgba(200,16,46,0.22) 0%, rgba(15,23,42,0.12) 48%, rgba(9,12,18,0) 78%)',
              }}
            />
          )}

          {/* Status Bar (always visible except full camera / boot) */}
          {hmi.screen !== 'camera' && !bootActive && (
            <div
              className={`relative z-20 flex h-[40px] items-center justify-between border-b px-5 text-[12px] ${topBarBg}`}
            >
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onSelectScreen('home')}
                  className="font-display font-semibold tracking-tight hover:text-[#E11D48] transition-colors cursor-pointer"
                >
                  Mazda Connect
                </button>
                <span className={`${mutedText} tabular-nums`}>
                  Số {telemetry.gear}
                </span>
                <span className={mutedText}>{telemetry.outsideTempC}°C</span>
              </div>

              <div className="flex items-center gap-4 tabular-nums">
                <span className="flex items-center gap-1.5">
                  <Bluetooth className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span>A2DP</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Wifi className="h-3.5 w-3.5" />
                  <span>2.4G</span>
                </span>
                <span className="flex items-center gap-1">
                  {hmi.muted ? (
                    <VolumeX className="h-3.5 w-3.5 text-[#E11D48]" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  <span>{hmi.muted ? 'Tắt' : hmi.volume}</span>
                </span>
                <span className="font-mono font-medium">{clockStr}</span>
              </div>
            </div>
          )}

          {/* Incoming call banner overlay */}
          {hmi.incomingCall && !bootActive && hmi.screen !== 'camera' && (
            <div className="absolute top-[48px] left-1/2 z-40 -translate-x-1/2 w-[520px] rounded-lg border border-[#334155] bg-[#121824] px-4 py-3 text-[#F1F5F9] shadow-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#16A34A]/20 text-[#22C55E]">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[13px] font-semibold leading-tight">Minh Tuấn (Bluetooth HFP)</p>
                  <p className="text-[11px] text-[#94A3B8]">Cuộc gọi đến · Nhấn núm xoay để nghe</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onAnswerCall}
                  className="rounded-md bg-[#16A34A] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#15803D] cursor-pointer"
                >
                  Nghe
                </button>
                <button
                  type="button"
                  onClick={onEndCall}
                  className="rounded-md bg-[#DC2626] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#B91C1C] cursor-pointer"
                >
                  Từ chối
                </button>
              </div>
            </div>
          )}

          {/* Main 800x440 content area */}
          <div className={`relative z-10 ${hmi.screen === 'camera' ? 'h-[480px]' : 'h-[440px]'}`}>
            {/* 1. HOME SCREEN — Iconic Mazda 5-item Arc Menu */}
            {hmi.screen === 'home' && (
              <div className="flex h-full flex-col justify-between px-8 pt-6 pb-5">
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className={`text-[12px] ${mutedText}`}>CMU150 · Slint 800×480</p>
                    <h2 className="mt-0.5 text-[24px] font-semibold tracking-tight">
                      {HOME_MENU_ITEMS[hmi.focusIndex]?.label ?? 'Màn hình chính'}
                    </h2>
                  </div>
                  <p className={`text-[12px] ${mutedText} tabular-nums`}>
                    Xoay núm HMI hoặc chạm chọn · {telemetry.speedKmh} km/h
                  </p>
                </div>

                {/* Arc menu strip */}
                <div className="relative flex items-center justify-center gap-4 py-6">
                  {HOME_MENU_ITEMS.map((item, idx) => {
                    const Icon = item.icon;
                    const active = hmi.focusIndex === idx;
                    const offset = Math.abs(idx - 2);
                    const arcTranslateY = offset * 16;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => onChangeFocus(idx)}
                        onClick={() => {
                          onChangeFocus(idx);
                          onSelectScreen(item.id);
                        }}
                        style={{
                          transform: `translateY(${arcTranslateY}px) scale(${active ? 1.08 : 0.94})`,
                        }}
                        className={`group flex w-[134px] flex-col items-center rounded-xl border px-3 py-5 transition-all duration-150 cursor-pointer ${
                          active
                            ? 'border-[#E11D48] bg-[#E11D48]/15 text-white shadow-[0_0_28px_rgba(225,29,72,0.22)]'
                            : isNight
                              ? 'border-[#1F2937] bg-[#121824]/90 text-[#CBD5E1] hover:border-[#334155]'
                              : 'border-[#CBD5E1] bg-white/95 text-[#334155] hover:border-[#94A3B8]'
                        }`}
                      >
                        <div
                          className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full ${
                            active
                              ? 'bg-[#E11D48] text-white'
                              : isNight
                                ? 'bg-[#1E293B] text-[#E2E8F0]'
                                : 'bg-[#E2E8F0] text-[#0F172A]'
                          }`}
                        >
                          <Icon className="h-6 w-6" />
                        </div>
                        <span className={`text-[14px] font-semibold whitespace-nowrap ${active && !isNight ? 'text-[#0F172A]' : ''}`}>
                          {item.label}
                        </span>
                        <span className={`mt-1 text-[11px] whitespace-nowrap ${active && isNight ? 'text-[#FDA4AF]' : mutedText}`}>
                          {item.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Bottom quick summary bar */}
                <div className={`flex items-center justify-between border-t pt-3 text-[12px] ${isNight ? 'border-[#1F2937]' : 'border-[#CBD5E1]'}`}>
                  <div className="flex items-center gap-3">
                    <Music className="h-3.5 w-3.5 text-[#E11D48]" />
                    <span>
                      {hmi.audioSource === 'bt_a2dp'
                        ? `${activeTrack.title} · ${activeTrack.artist}`
                        : `${activeStation.band} ${activeStation.freq} · ${activeStation.name}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onSelectScreen('settings')}
                      className={`flex items-center gap-1.5 hover:text-[#E11D48] cursor-pointer ${mutedText}`}
                    >
                      <Settings className="h-3.5 w-3.5" />
                      <span>Cài đặt</span>
                    </button>
                    <button
                      type="button"
                      onClick={onTriggerIncomingCall}
                      className={`flex items-center gap-1.5 hover:text-[#E11D48] cursor-pointer ${mutedText}`}
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>Thử cuộc gọi</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 2. ENTERTAINMENT (FM / AM / BT A2DP / HFP Phone) */}
            {hmi.screen === 'entertainment' && (
              <div className="flex h-full flex-col px-6 py-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onBack}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer ${cardBg}`}
                      aria-label="Quay lại"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <h2 className="text-[20px] font-semibold">Âm thanh & Rảnh tay</h2>
                  </div>

                  <div className={`flex items-center gap-1 rounded-lg border p-1 ${cardBg}`}>
                    {(
                      [
                        { id: 'fm', label: 'FM' },
                        { id: 'am', label: 'AM' },
                        { id: 'bt_a2dp', label: 'Bluetooth' },
                        { id: 'phone', label: 'HFP' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => onSetAudioSource(tab.id)}
                        className={`rounded-md px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                          hmi.audioSource === tab.id
                            ? 'bg-[#E11D48] text-white'
                            : `${mutedText} hover:text-[#F1F5F9]`
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {(hmi.audioSource === 'fm' || hmi.audioSource === 'am') && (
                  <div className="mt-6 grid flex-1 grid-cols-12 gap-5">
                    <div className={`col-span-7 flex flex-col justify-between rounded-xl border p-6 ${cardBg}`}>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className={mutedText}>Bộ dò sóng · I2C Tuner</span>
                        <span className={mutedText}>{activeStation.genre}</span>
                      </div>
                      <div>
                        <p className="font-mono text-[56px] font-semibold leading-none tracking-tight tabular-nums">
                          {activeStation.freq}
                          <span className="ml-2 text-[20px] text-[#E11D48]">{activeStation.band}</span>
                        </p>
                        <p className="mt-2 text-[18px] font-medium">{activeStation.name}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onStepStation(-1)}
                          className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-[13px] cursor-pointer ${cardBg} hover:border-[#E11D48]`}
                        >
                          <SkipBack className="h-4 w-4" />
                          <span>Dò lùi</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onStepStation(1)}
                          className="flex items-center gap-2 rounded-lg bg-[#E11D48] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#BE123C] cursor-pointer"
                        >
                          <span>Dò tới</span>
                          <SkipForward className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className={`col-span-5 rounded-xl border p-4 ${cardBg}`}>
                      <p className={`mb-3 flex items-center gap-2 text-[12px] font-medium ${mutedText}`}>
                        <Radio className="h-3.5 w-3.5" />
                        <span>Kênh đã lưu</span>
                      </p>
                      <div className="space-y-2">
                        {RADIO_STATIONS.map((st, idx) => (
                          <button
                            key={st.freq}
                            type="button"
                            onClick={() => {
                              onSetAudioSource(st.band === 'FM' ? 'fm' : 'am');
                              onStepStation(idx - hmi.stationIndex);
                            }}
                            className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-[13px] cursor-pointer ${
                              idx === hmi.stationIndex
                                ? 'border-[#E11D48] bg-[#E11D48]/12'
                                : isNight
                                  ? 'border-transparent hover:bg-[#1E293B]'
                                  : 'border-transparent hover:bg-[#E2E8F0]'
                            }`}
                          >
                            <span className="font-medium">{st.name}</span>
                            <span className="font-mono text-[12px] tabular-nums text-[#E11D48]">
                              {st.freq} {st.band}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {hmi.audioSource === 'bt_a2dp' && (
                  <div className={`mt-6 flex flex-1 items-center gap-7 rounded-xl border p-6 ${cardBg}`}>
                    <div className="relative h-[220px] w-[220px] shrink-0 overflow-hidden rounded-lg border border-[#263142] bg-[#1E293B]">
                      {!albumImgError ? (
                        <img
                          src={ALBUM_COVER_IMG}
                          alt="Bìa album Đường đêm ven biển"
                          referrerPolicy="no-referrer"
                          onError={() => setAlbumImgError(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1E293B] to-[#0B0E14] text-[#94A3B8]">
                          <Music className="h-10 w-10 text-[#E11D48]" />
                          <span className="mt-2 text-[12px]">Bluetooth A2DP</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between self-stretch py-1">
                      <div>
                        <p className={`text-[12px] ${mutedText}`}>Bluetooth A2DP · TI WL18xx (mô phỏng)</p>
                        <h3 className="mt-1 text-[24px] font-semibold">{activeTrack.title}</h3>
                        <p className={`mt-0.5 text-[14px] ${mutedText}`}>
                          {activeTrack.artist} · {activeTrack.album}
                        </p>
                      </div>

                      <div>
                        <div className="flex justify-between font-mono text-[12px] tabular-nums text-[#94A3B8]">
                          <span>{formatSeconds(hmi.trackElapsedSec)}</span>
                          <span>{formatSeconds(activeTrack.durationSec)}</span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#1E293B]">
                          <div
                            className="h-full bg-[#E11D48] transition-all duration-300"
                            style={{
                              width: `${Math.min(100, (hmi.trackElapsedSec / activeTrack.durationSec) * 100)}%`,
                            }}
                          />
                        </div>

                        <div className="mt-5 flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() => onStepTrack(-1)}
                            className={`flex h-11 w-11 items-center justify-center rounded-full border cursor-pointer ${cardBg} hover:border-[#E11D48]`}
                            aria-label="Bài trước"
                          >
                            <SkipBack className="h-5 w-5" />
                          </button>
                          <button
                            type="button"
                            onClick={onTogglePlay}
                            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E11D48] text-white hover:bg-[#BE123C] cursor-pointer"
                            aria-label={hmi.isPlaying ? 'Tạm dừng' : 'Phát'}
                          >
                            {hmi.isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onStepTrack(1)}
                            className={`flex h-11 w-11 items-center justify-center rounded-full border cursor-pointer ${cardBg} hover:border-[#E11D48]`}
                            aria-label="Bài tiếp"
                          >
                            <SkipForward className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {hmi.audioSource === 'phone' && (
                  <div className={`mt-6 flex flex-1 flex-col items-center justify-center rounded-xl border p-6 text-center ${cardBg}`}>
                    <div
                      className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full ${
                        hmi.callActive
                          ? 'bg-[#16A34A]/20 text-[#22C55E]'
                          : 'bg-[#1E293B] text-[#94A3B8]'
                      }`}
                    >
                      <Phone className="h-7 w-7" />
                    </div>
                    <h3 className="text-[20px] font-semibold">
                      {hmi.callActive ? 'Đang gọi: Minh Tuấn' : 'Bluetooth Rảnh tay (HFP)'}
                    </h3>
                    <p className={`mt-1 text-[13px] tabular-nums ${mutedText}`}>
                      {hmi.callActive
                        ? `Thời lượng ${formatSeconds(hmi.callSeconds)} · Định tuyến mic/loa ưu tiên`
                        : 'Sẵn sàng đồng bộ danh bạ PBAP qua TI WL18xx'}
                    </p>
                    <div className="mt-6 flex items-center gap-3">
                      {!hmi.callActive ? (
                        <button
                          type="button"
                          onClick={onTriggerIncomingCall}
                          className="rounded-lg bg-[#E11D48] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#BE123C] cursor-pointer"
                        >
                          Giả lập cuộc gọi đến
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onEndCall}
                          className="flex items-center gap-2 rounded-lg bg-[#DC2626] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#B91C1C] cursor-pointer"
                        >
                          <PhoneOff className="h-4 w-4" />
                          <span>Kết thúc cuộc gọi</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. REVERSE CAMERA & CAN BUS */}
            {hmi.screen === 'camera' && (
              <div className="relative h-full w-full overflow-hidden bg-black">
                {!camImgError ? (
                  <img
                    src={REVERSE_CAMERA_IMG}
                    alt="Khung hình camera lùi góc rộng"
                    referrerPolicy="no-referrer"
                    onError={() => setCamImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#1E293B] to-[#05070B] text-[#94A3B8]">
                    <span>Nguồn video CSI/IPU camera lùi (800×480)</span>
                  </div>
                )}

                {/* Dynamic steering trajectory SVG overlay */}
                {hmi.settings.guideLinesDynamic && (
                  <svg
                    viewBox="0 0 800 480"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    aria-label="Vạch dẫn hướng đánh lái động"
                  >
                    {/* Static red danger zone */}
                    <path d="M 190 420 L 610 420" stroke="#EF4444" strokeWidth="4" strokeDasharray="16 10" opacity="0.9" />
                    {/* Amber middle line */}
                    <path d="M 225 350 L 575 350" stroke="#F59E0B" strokeWidth="3" strokeDasharray="14 10" opacity="0.85" />
                    {/* Dynamic left & right rails */}
                    <path
                      d={`M ${leftNearX} 475 Q ${ctrlLeftX} 330 ${leftFarX} 215`}
                      fill="none"
                      stroke="#22C55E"
                      strokeWidth="5"
                      strokeLinecap="round"
                      opacity="0.92"
                    />
                    <path
                      d={`M ${rightNearX} 475 Q ${ctrlRightX} 330 ${rightFarX} 215`}
                      fill="none"
                      stroke="#22C55E"
                      strokeWidth="5"
                      strokeLinecap="round"
                      opacity="0.92"
                    />
                    {/* Center dashed projection */}
                    <path
                      d={`M 400 475 Q ${400 + curveShift * 0.42} 330 ${400 + curveShift} 215`}
                      fill="none"
                      stroke="#F8FAFC"
                      strokeWidth="2.5"
                      strokeDasharray="10 10"
                      opacity="0.6"
                    />
                  </svg>
                )}

                {/* Top overlay */}
                <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/45 to-transparent px-5 py-3 text-white">
                  <div className="flex items-center gap-3 text-[12px]">
                    <span className="font-semibold text-[#F87171]">
                      {telemetry.gear === 'R' ? 'ƯU TIÊN SỐ LÙI (R)' : 'Xem trước Camera lùi'}
                    </span>
                    <span className="text-white/70">·</span>
                    <span className="font-mono tabular-nums">
                      Góc lái: {telemetry.steeringAngleDeg > 0 ? `+${telemetry.steeringAngleDeg}` : telemetry.steeringAngleDeg}°
                    </span>
                  </div>
                  {telemetry.gear !== 'R' && (
                    <button
                      type="button"
                      onClick={onBack}
                      className="rounded-md bg-black/60 border border-white/20 px-3 py-1 text-[12px] hover:bg-black/80 cursor-pointer"
                    >
                      Thoát
                    </button>
                  )}
                </div>

                {/* Bottom CAN telemetry scrim */}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 via-black/55 to-transparent px-5 py-3 text-[12px] text-white tabular-nums">
                  <div className="flex items-center gap-5 font-mono">
                    <span>Cảm biến sau: <strong className={telemetry.rearDistanceCm < 60 ? 'text-[#F87171]' : 'text-[#4ADE80]'}>{telemetry.rearDistanceCm} cm</strong></span>
                    <span className="text-white/60">0x217 · STEER</span>
                    <span className="text-white/60">0x165 · GEAR</span>
                  </div>
                  <span className="text-white/80">Chuyển về P/D để đóng</span>
                </div>
              </div>
            )}

            {/* 4. ANDROID AUTO / APPLE CARPLAY */}
            {hmi.screen === 'projection' && (
              <div className="flex h-full flex-col px-6 py-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onBack}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer ${cardBg}`}
                      aria-label="Quay lại"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <h2 className="text-[20px] font-semibold">Android Auto / CarPlay có dây</h2>
                  </div>

                  <div className={`flex items-center gap-1 rounded-lg border p-1 ${cardBg}`}>
                    <button
                      type="button"
                      onClick={() => onSetProjectionProtocol('android_auto')}
                      className={`rounded-md px-3 py-1 text-[12px] font-medium cursor-pointer ${
                        hmi.projectionProtocol === 'android_auto'
                          ? 'bg-[#E11D48] text-white'
                          : mutedText
                      }`}
                    >
                      Android Auto
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetProjectionProtocol('carplay')}
                      className={`rounded-md px-3 py-1 text-[12px] font-medium cursor-pointer ${
                        hmi.projectionProtocol === 'carplay'
                          ? 'bg-[#E11D48] text-white'
                          : mutedText
                      }`}
                    >
                      Apple CarPlay
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid flex-1 grid-cols-12 gap-5">
                  <div className={`col-span-5 flex flex-col justify-between rounded-xl border p-5 ${cardBg}`}>
                    <div>
                      <p className={`text-[12px] ${mutedText}`}>
                        {hmi.projectionProtocol === 'android_auto'
                          ? 'Giao thức USB AOA 2.0'
                          : 'Giao thức iAP2 + MFi'}
                      </p>
                      <h3 className="mt-1 text-[18px] font-semibold">
                        {hmi.projectionProtocol === 'android_auto'
                          ? 'Khả thi khi có VPU/H.264'
                          : 'Cần phần cứng Hub MFi'}
                      </h3>
                      <p className={`mt-2 text-[12px] leading-relaxed ${mutedText}`}>
                        {hmi.projectionProtocol === 'android_auto'
                          ? 'Bắt tay USB OTG qua AOA 2.0, nhận luồng H.264 800×480 và phản hồi cảm ứng/núm xoay ngược lại điện thoại.'
                          : 'CMU150 nguyên bản đời cũ chưa tích hợp chip xác thực Apple MFi ở hub USB. Cần thay module USB hỗ trợ CarPlay.'}
                      </p>
                    </div>

                    <div className="mt-4">
                      {hmi.projectionProtocol === 'carplay' && (
                        <div className="mb-3 flex items-start gap-2 rounded-lg border border-[#D97706]/40 bg-[#D97706]/10 p-2.5 text-[11px] text-[#FBBF24]">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>Mô phỏng giao diện; trên xe thật bị chặn nếu thiếu chip MFi.</span>
                        </div>
                      )}
                      {!hmi.projectionConnected ? (
                        <button
                          type="button"
                          onClick={onConnectProjection}
                          disabled={hmi.projectionHandshaking}
                          className="w-full rounded-lg bg-[#E11D48] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#BE123C] disabled:opacity-60 cursor-pointer"
                        >
                          {hmi.projectionHandshaking
                            ? 'Đang bắt tay USB...'
                            : `Giả lập cắm cáp ${hmi.projectionProtocol === 'android_auto' ? 'Android' : 'iPhone'}`}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onDisconnectProjection}
                          className={`w-full rounded-lg border px-4 py-2 text-[13px] font-medium cursor-pointer ${cardBg} hover:border-[#E11D48]`}
                        >
                          Ngắt kết nối
                        </button>
                      )}
                    </div>
                  </div>

                  <div className={`col-span-7 overflow-hidden rounded-xl border ${cardBg}`}>
                    {hmi.projectionConnected ? (
                      <div className="flex h-full flex-col bg-[#0C111B]">
                        <div className="flex items-center justify-between border-b border-[#1F2937] px-4 py-2.5 text-[12px]">
                          <span className="flex items-center gap-1.5 text-[#4ADE80]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>
                              {hmi.projectionProtocol === 'android_auto'
                                ? 'Android Auto · 800×480'
                                : 'CarPlay (Mô phỏng) · 800×480'}
                            </span>
                          </span>
                          <span className="font-mono text-[#94A3B8]">H.264 · 30 fps</span>
                        </div>
                        <div className="grid flex-1 grid-cols-3 gap-3 p-4">
                          <div className="col-span-2 flex flex-col justify-between rounded-lg bg-[#141D2E] p-4">
                            <div className="flex items-center gap-2 text-[12px] text-[#38BDF8]">
                              <Compass className="h-4 w-4" />
                              <span>Rẽ phải sau 350 m · Đại lộ Võ Văn Kiệt</span>
                            </div>
                            <div className="my-3 h-24 rounded border border-[#1E293B] bg-[#0B1220] p-3">
                              <svg viewBox="0 0 260 72" className="h-full w-full">
                                <path d="M 10 56 L 140 56 Q 170 56 170 30 L 240 30" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
                                <circle cx="48" cy="56" r="5" fill="#E11D48" />
                              </svg>
                            </div>
                            <p className="text-[11px] text-[#94A3B8] tabular-nums">ETA 14:25 · 6.4 km</p>
                          </div>
                          <div className="flex flex-col justify-between rounded-lg bg-[#141D2E] p-3 text-[12px]">
                            <div>
                              <p className="font-medium text-white">Đang phát</p>
                              <p className="mt-1 text-[11px] text-[#94A3B8]">{activeTrack.title}</p>
                            </div>
                            <div className="space-y-2 border-t border-[#1E293B] pt-2 text-[11px] text-[#CBD5E1]">
                              <p>Tin nhắn: 0 mới</p>
                              <p>Cuộc gọi: Sẵn sàng</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                        <Smartphone className={`h-10 w-10 ${mutedText}`} />
                        <p className="mt-3 text-[14px] font-medium">Chưa có thiết bị USB kết nối</p>
                        <p className={`mt-1 text-[12px] ${mutedText}`}>
                          Bấm nút giả lập cắm cáp để xem khung chiếu 800×480
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 5. OFFLINE VECTOR MAP */}
            {hmi.screen === 'map' && (
              <div className="relative h-full w-full overflow-hidden bg-[#0E1520]">
                <svg
                  viewBox="0 0 800 440"
                  className="h-full w-full transition-transform duration-150"
                  style={{
                    transform: `translate(${hmi.mapPanX}px, ${hmi.mapPanY}px) scale(${0.85 + hmi.mapZoom * 0.25})`,
                  }}
                >
                  <rect width="800" height="440" fill={isNight ? '#0E1520' : '#E2E8F0'} />
                  {/* River */}
                  <path
                    d="M -40 310 Q 190 250 360 330 T 860 280 L 860 340 Q 610 385 360 375 T -40 355 Z"
                    fill={isNight ? '#15253A' : '#93C5FD'}
                  />
                  {/* Parks */}
                  <rect x="85" y="70" width="120" height="90" rx="14" fill={isNight ? '#14261E' : '#BBF7D0'} />
                  <rect x="560" y="95" width="130" height="80" rx="14" fill={isNight ? '#14261E' : '#BBF7D0'} />
                  {/* Minor grid roads */}
                  {[110, 220, 330, 440, 550, 660].map((x) => (
                    <line key={`vx-${x}`} x1={x} y1={0} x2={x} y2={440} stroke={isNight ? '#1C2636' : '#CBD5E1'} strokeWidth="2" />
                  ))}
                  {[80, 160, 240, 390].map((y) => (
                    <line key={`hy-${y}`} x1={0} y1={y} x2={800} y2={y} stroke={isNight ? '#1C2636' : '#CBD5E1'} strokeWidth="2" />
                  ))}
                  {/* Main arterial highways */}
                  <path d="M 0 185 L 340 185 L 520 220 L 800 220" fill="none" stroke={isNight ? '#3B4C66' : '#FFFFFF'} strokeWidth="8" />
                  <path d="M 380 0 L 380 440" fill="none" stroke={isNight ? '#3B4C66' : '#FFFFFF'} strokeWidth="8" />
                  {/* Planned route */}
                  <path d="M 380 265 L 380 185 L 520 220 L 660 220" fill="none" stroke="#E11D48" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                  {/* Labels */}
                  <text x="278" y="174" fill={isNight ? '#CBD5E1' : '#334155'} fontSize="11" fontFamily="DM Sans">Đại lộ Đông Tây</text>
                  <text x="530" y="208" fill={isNight ? '#CBD5E1' : '#334155'} fontSize="11" fontFamily="DM Sans">Cầu Thủ Thiêm</text>
                  <text x="108" y="120" fill={isNight ? '#6EE7B7' : '#166534'} fontSize="10" fontFamily="DM Sans">Công viên</text>
                  {/* Car arrow */}
                  <g transform="translate(380, 265)">
                    <circle r="14" fill="rgba(225,29,72,0.22)" />
                    <polygon points="0,-10 8,8 0,4 -8,8" fill="#E11D48" stroke="#FFFFFF" strokeWidth="1.5" />
                  </g>
                </svg>

                {/* HUD overlay controls */}
                <div className={`absolute top-4 left-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-[12px] ${cardBg}`}>
                  <button type="button" onClick={onBack} className="hover:text-[#E11D48] cursor-pointer" aria-label="Quay lại">
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <span>Bản đồ vector ngoại tuyến · Mức zoom {hmi.mapZoom}×</span>
                </div>

                <div className="absolute right-4 bottom-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => onMapZoom(1)}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border cursor-pointer ${cardBg}`}
                    aria-label="Phóng to"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMapZoom(-1)}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border cursor-pointer ${cardBg}`}
                    aria-label="Thu nhỏ"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMapPan(0, 0)}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border cursor-pointer ${cardBg}`}
                    aria-label="Về giữa"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* 6. VEHICLE TELEMETRY & FUEL ECONOMY */}
            {hmi.screen === 'vehicle' && (
              <div className="flex h-full flex-col px-6 py-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onBack}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer ${cardBg}`}
                      aria-label="Quay lại"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <h2 className="text-[20px] font-semibold">Thông tin xe & CAN bus</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectScreen('settings')}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[12px] cursor-pointer ${cardBg} hover:border-[#E11D48]`}
                  >
                    <Settings className="h-3.5 w-3.5" />
                    <span>Mở cài đặt</span>
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-4 gap-3 tabular-nums">
                  {[
                    { label: 'Tốc độ', value: `${telemetry.speedKmh} km/h` },
                    { label: 'Vòng tua', value: `${telemetry.rpm} rpm` },
                    { label: 'Nước mát', value: `${telemetry.coolantC} °C` },
                    { label: 'Ắc quy', value: `${telemetry.batteryV.toFixed(1)} V` },
                  ].map((m) => (
                    <div key={m.label} className={`rounded-xl border px-4 py-3.5 ${cardBg}`}>
                      <p className={`text-[11px] ${mutedText}`}>{m.label}</p>
                      <p className="mt-1 font-mono text-[20px] font-semibold">{m.value}</p>
                    </div>
                  ))}
                </div>

                <div className={`mt-4 flex flex-1 flex-col justify-between rounded-xl border p-5 ${cardBg}`}>
                  <div className="flex items-baseline justify-between">
                    <p className="text-[14px] font-medium">Lịch sử tiêu hao nhiên liệu (L / 100 km)</p>
                    <span className="font-mono text-[12px] text-[#E11D48] tabular-nums">
                      Bình nhiên liệu: {telemetry.fuelPercent}%
                    </span>
                  </div>
                  <div className="mt-3 flex h-[150px] items-end justify-between gap-4 px-2">
                    {FUEL_ECONOMY_BARS.map((bar) => (
                      <div key={bar.label} className="flex flex-1 flex-col items-center gap-1.5">
                        <span className="font-mono text-[11px] tabular-nums">{bar.value.toFixed(1)}</span>
                        <div className="relative h-[108px] w-full overflow-hidden rounded-t bg-[#1E293B]">
                          <div
                            className="absolute inset-x-0 bottom-0 rounded-t bg-[#E11D48]"
                            style={{ height: `${Math.min(100, (bar.value / 10) * 100)}%` }}
                          />
                        </div>
                        <span className={`text-[11px] ${mutedText}`}>{bar.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 7. SETTINGS */}
            {hmi.screen === 'settings' && (
              <div className="flex h-full flex-col px-6 py-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onBack}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer ${cardBg}`}
                      aria-label="Quay lại"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <h2 className="text-[20px] font-semibold">Cài đặt hệ thống</h2>
                  </div>
                  <span className={`font-mono text-[11px] ${mutedText}`}>
                    Mục tiêu: Rust · Slint 800×480
                  </span>
                </div>

                <div className={`mt-5 divide-y rounded-xl border ${cardBg} ${isNight ? 'divide-[#1F2937]' : 'divide-[#E2E8F0]'}`}>
                  {[
                    {
                      label: 'Tự chuyển sáng / tối theo đèn pha',
                      desc: 'Đọc trạng thái đèn xe từ Renesas V850',
                      checked: hmi.settings.autoThemeWithLights,
                      onToggle: () => onUpdateSettings({ autoThemeWithLights: !hmi.settings.autoThemeWithLights }),
                    },
                    {
                      label: 'Vạch đánh lái động trên Camera lùi',
                      desc: 'Tính toán góc cong từ khung CAN góc vô-lăng',
                      checked: hmi.settings.guideLinesDynamic,
                      onToggle: () => onUpdateSettings({ guideLinesDynamic: !hmi.settings.guideLinesDynamic }),
                    },
                    {
                      label: 'Khóa cửa tự động khi xe di chuyển',
                      desc: 'Gửi lệnh khóa qua CAN khi tốc độ > 20 km/h',
                      checked: hmi.settings.autoLockDoors,
                      onToggle: () => onUpdateSettings({ autoLockDoors: !hmi.settings.autoLockDoors }),
                    },
                    {
                      label: 'Hiển thị vùng vẽ lại (Slint dirty-rect)',
                      desc: 'Minh họa tối ưu CPU renderer trên i.MX6 Dual',
                      checked: hmi.settings.showDirtyRectOverlay,
                      onToggle: () => onUpdateSettings({ showDirtyRectOverlay: !hmi.settings.showDirtyRectOverlay }),
                    },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between px-5 py-3">
                      <div>
                        <p className="text-[13px] font-medium">{row.label}</p>
                        <p className={`text-[11px] ${mutedText}`}>{row.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={row.onToggle}
                        className={`h-6 w-11 rounded-full transition-colors cursor-pointer ${
                          row.checked ? 'bg-[#E11D48]' : 'bg-[#334155]'
                        }`}
                        aria-label={row.label}
                      >
                        <span
                          className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                            row.checked ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                  <div className="flex items-center justify-between px-5 py-3.5">
                    <span className="text-[13px] font-medium">Độ sáng màn hình (PWM)</span>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={50}
                        max={100}
                        value={hmi.settings.hudBrightness}
                        onChange={(e) => onUpdateSettings({ hudBrightness: Number(e.target.value) })}
                        className="w-36 accent-[#E11D48]"
                      />
                      <span className="w-10 text-right font-mono text-[12px] tabular-nums">
                        {hmi.settings.hudBrightness}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Slint dirty-rect visualizer overlay */}
          {hmi.settings.showDirtyRectOverlay && !bootActive && dirtyRects.length > 0 && (
            <div className="pointer-events-none absolute inset-0 z-30">
              {dirtyRects.map((rect) => (
                <div
                  key={rect.id}
                  style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
                  className="absolute border border-dashed border-[#E11D48] bg-[#E11D48]/10"
                >
                  <span className="bg-[#E11D48] px-1 py-0.5 font-mono text-[9px] text-white">
                    {rect.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Cold Boot Sequence Overlay */}
          {bootActive && (
            <div className="absolute inset-0 z-50 flex flex-col justify-between bg-[#070A0F] p-8 text-[#F1F5F9]">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[12px] text-[#94A3B8]">
                  Mô phỏng khởi động lạnh · i.MX6 Dual ARMv7
                </p>
                <button
                  type="button"
                  onClick={onSkipBoot}
                  className="rounded-md border border-[#334155] px-3 py-1 text-[12px] text-[#CBD5E1] hover:border-[#E11D48] cursor-pointer"
                >
                  Bỏ qua
                </button>
              </div>

              <div className="my-auto text-center">
                <h2 className="font-display text-[34px] font-bold tracking-tight">
                  CMU150 <span className="text-[#E11D48]">Rust</span>
                </h2>
                <p className="mt-2 font-mono text-[13px] text-[#94A3B8] tabular-nums">
                  {(bootElapsedMs / 1000).toFixed(2)}s · {bootStages[bootStageIndex]?.label ?? 'Đang nạp...'}
                </p>
                <div className="mx-auto mt-6 w-[440px] space-y-2 text-left">
                  {bootStages.map((st, idx) => {
                    const done = idx < bootStageIndex;
                    const current = idx === bootStageIndex;
                    return (
                      <div
                        key={st.id}
                        className={`flex items-center justify-between rounded-md border px-3 py-1.5 font-mono text-[11px] tabular-nums ${
                          current
                            ? 'border-[#E11D48] bg-[#E11D48]/12 text-white'
                            : done
                              ? 'border-[#1F2937] bg-[#121721] text-[#4ADE80]'
                              : 'border-[#141A24] text-[#475569]'
                        }`}
                      >
                        <span>{st.label} · {st.subsystem}</span>
                        <span>{st.durationMs} ms</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <p className="text-center text-[11px] text-[#64748B]">
                Lưu ý: Trên CMU150 FW 59.00.545 thật, bước HAB chỉ qua được khi có chữ ký OEM hợp lệ.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
