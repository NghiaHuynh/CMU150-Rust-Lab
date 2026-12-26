import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Home,
  Map as MapIcon,
  Music,
  RotateCcw,
  RotateCw,
  Star,
  Sun,
  Moon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GearState, HmiScreen, VehicleTelemetry } from '../types/cmu';

interface HmiCommanderProps {
  volume: number;
  muted: boolean;
  telemetry: VehicleTelemetry;
  dirtyRectEnabled: boolean;
  onRotate: (delta: number) => void;
  onPressCenter: () => void;
  onTilt: (dir: 'up' | 'down' | 'left' | 'right') => void;
  onHardButton: (target: HmiScreen | 'back') => void;
  onVolumeDelta: (delta: number) => void;
  onToggleMute: () => void;
  onSetGear: (gear: GearState) => void;
  onSetSteeringAngle: (deg: number) => void;
  onToggleHeadlights: () => void;
  onToggleDirtyRect: () => void;
}

export const HmiCommander: React.FC<HmiCommanderProps> = ({
  volume,
  muted,
  telemetry,
  dirtyRectEnabled,
  onRotate,
  onPressCenter,
  onTilt,
  onHardButton,
  onVolumeDelta,
  onToggleMute,
  onSetGear,
  onSetSteeringAngle,
  onToggleHeadlights,
  onToggleDirtyRect,
}) => {
  const [dialRotation, setDialRotation] = useState(0);
  const lastYRef = useRef<number | null>(null);

  const triggerStep = (delta: number) => {
    setDialRotation((prev) => prev + delta * 30);
    onRotate(delta);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    triggerStep(e.deltaY > 0 ? 1 : -1);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    lastYRef.current = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (lastYRef.current === null) return;
    const dy = lastYRef.current - e.clientY;
    if (Math.abs(dy) >= 18) {
      triggerStep(dy > 0 ? 1 : -1);
      lastYRef.current = e.clientY;
    }
  };

  const handlePointerUp = () => {
    lastYRef.current = null;
  };

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-[#1F2937] bg-[#121721] p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-semibold text-[#F1F5F9]">Cụm núm xoay HMI Commander</h3>
          <p className="text-[12px] text-[#94A3B8]">Cuộn chuột, gạt 4 hướng hoặc bấm phím mũi tên</p>
        </div>
      </div>

      {/* Physical rotary cluster */}
      <div className="flex flex-col items-center gap-4 border-y border-[#1F2937] py-5">
        <div className="relative flex h-[156px] w-[156px] items-center justify-center">
          {/* Outer tilt buttons */}
          <button
            type="button"
            onClick={() => onTilt('up')}
            aria-label="Gạt lên"
            className="absolute top-0 flex h-8 w-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#1E293B] hover:text-white cursor-pointer"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onTilt('down')}
            aria-label="Gạt xuống"
            className="absolute bottom-0 flex h-8 w-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#1E293B] hover:text-white cursor-pointer"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onTilt('left')}
            aria-label="Gạt trái"
            className="absolute left-0 flex h-8 w-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#1E293B] hover:text-white cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onTilt('right')}
            aria-label="Gạt phải"
            className="absolute right-0 flex h-8 w-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#1E293B] hover:text-white cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Main rotary dial */}
          <div
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="relative flex h-[96px] w-[96px] items-center justify-center rounded-full border-2 border-[#334155] bg-[#0B0E14] shadow-inner select-none"
          >
            <div
              className="pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-[#475569] transition-transform duration-150"
              style={{ transform: `rotate(${dialRotation}deg)` }}
            >
              <span className="absolute top-1 left-1/2 h-2 w-1 -translate-x-1/2 rounded-full bg-[#E11D48]" />
            </div>
            <button
              type="button"
              onClick={onPressCenter}
              className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-[#1E293B] text-[11px] font-semibold text-[#F1F5F9] hover:bg-[#E11D48] transition-colors cursor-pointer"
              aria-label="Nhấn chọn"
            >
              OK
            </button>
          </div>
        </div>

        {/* Fine rotary buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => triggerStep(-1)}
            className="flex items-center gap-1.5 rounded-md border border-[#1F2937] bg-[#0B0E14] px-3 py-1.5 text-[12px] text-[#CBD5E1] hover:border-[#E11D48] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Xoay trái</span>
          </button>
          <button
            type="button"
            onClick={() => triggerStep(1)}
            className="flex items-center gap-1.5 rounded-md border border-[#1F2937] bg-[#0B0E14] px-3 py-1.5 text-[12px] text-[#CBD5E1] hover:border-[#E11D48] cursor-pointer"
          >
            <span>Xoay phải</span>
            <RotateCw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 5 Mazda Hard Buttons */}
        <div className="grid w-full grid-cols-5 gap-2">
          {[
            { label: 'Home', icon: Home, target: 'home' as const },
            { label: 'Nhạc', icon: Music, target: 'entertainment' as const },
            { label: 'Bản đồ', icon: MapIcon, target: 'map' as const },
            { label: 'Xe', icon: Star, target: 'vehicle' as const },
            { label: 'Quay lại', icon: ArrowLeft, target: 'back' as const },
          ].map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.label}
                type="button"
                onClick={() => onHardButton(btn.target)}
                className="flex flex-col items-center gap-1 rounded-lg border border-[#1F2937] bg-[#0B0E14] py-2 text-[11px] text-[#CBD5E1] hover:border-[#E11D48] hover:text-white transition-colors cursor-pointer"
              >
                <Icon className="h-4 w-4" />
                <span className="whitespace-nowrap">{btn.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Volume + Vehicle CAN controls */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-[#94A3B8]">Âm lượng</span>
          <div className="flex items-center gap-2 tabular-nums">
            <button
              type="button"
              onClick={() => onVolumeDelta(-2)}
              className="flex h-7 w-7 items-center justify-center rounded border border-[#1F2937] bg-[#0B0E14] text-[14px] hover:border-[#E11D48] cursor-pointer"
              aria-label="Giảm âm lượng"
            >
              −
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className={`flex h-7 items-center gap-1 rounded border px-2.5 text-[12px] cursor-pointer ${
                muted
                  ? 'border-[#E11D48] bg-[#E11D48]/15 text-[#FDA4AF]'
                  : 'border-[#1F2937] bg-[#0B0E14] text-[#F1F5F9]'
              }`}
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              <span className="font-mono">{muted ? 'Tắt' : volume}</span>
            </button>
            <button
              type="button"
              onClick={() => onVolumeDelta(2)}
              className="flex h-7 w-7 items-center justify-center rounded border border-[#1F2937] bg-[#0B0E14] text-[14px] hover:border-[#E11D48] cursor-pointer"
              aria-label="Tăng âm lượng"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[12px] text-[#94A3B8]">Cần số (CAN 0x165)</span>
          <div className="flex items-center gap-1 rounded-lg border border-[#1F2937] bg-[#0B0E14] p-0.5">
            {(['P', 'R', 'D'] as GearState[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onSetGear(g)}
                className={`rounded-md px-3.5 py-1 font-mono text-[12px] font-semibold transition-colors cursor-pointer ${
                  telemetry.gear === g
                    ? g === 'R'
                      ? 'bg-[#DC2626] text-white'
                      : 'bg-[#E11D48] text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-[#94A3B8]">Góc đánh lái (CAN 0x217)</span>
            <span className="font-mono tabular-nums text-[#F1F5F9]">
              {telemetry.steeringAngleDeg > 0 ? `+${telemetry.steeringAngleDeg}` : telemetry.steeringAngleDeg}°
            </span>
          </div>
          <input
            type="range"
            min={-35}
            max={35}
            value={telemetry.steeringAngleDeg}
            onChange={(e) => onSetSteeringAngle(Number(e.target.value))}
            className="mt-2 w-full accent-[#E11D48]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={onToggleHeadlights}
            className="flex items-center justify-center gap-2 rounded-lg border border-[#1F2937] bg-[#0B0E14] px-3 py-2 text-[12px] text-[#CBD5E1] hover:border-[#E11D48] cursor-pointer"
          >
            {telemetry.headlightsOn ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            <span>{telemetry.headlightsOn ? 'Đèn bật (Tối)' : 'Đèn tắt (Sáng)'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleDirtyRect}
            className={`rounded-lg border px-3 py-2 text-[12px] transition-colors cursor-pointer ${
              dirtyRectEnabled
                ? 'border-[#E11D48] bg-[#E11D48]/15 text-white'
                : 'border-[#1F2937] bg-[#0B0E14] text-[#CBD5E1] hover:border-[#E11D48]'
            }`}
          >
            Vùng vẽ dirty-rect
          </button>
        </div>
      </div>
    </div>
  );
};
