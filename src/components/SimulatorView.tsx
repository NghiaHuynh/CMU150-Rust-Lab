import React from 'react';
import { HARDWARE_SPECS } from '../data/cmuKnowledge';
import type {
  AudioSource,
  BootStage,
  DirtyRectBox,
  GearState,
  HmiScreen,
  HmiState,
  ProjectionProtocol,
  VehicleSettings,
  VehicleTelemetry,
} from '../types/cmu';
import { Screen800x480 } from './Screen800x480';
import { HmiCommander } from './HmiCommander';

interface SimulatorViewProps {
  hmi: HmiState;
  telemetry: VehicleTelemetry;
  dirtyRects: DirtyRectBox[];
  bootActive: boolean;
  bootStageIndex: number;
  bootStages: BootStage[];
  bootElapsedMs: number;
  usableRamMb: number;
  estimatedBootMs: number;
  onSkipBoot: () => void;
  onSelectScreen: (screen: HmiScreen) => void;
  onChangeFocus: (index: number) => void;
  onRotate: (delta: number) => void;
  onPressCenter: () => void;
  onTilt: (dir: 'up' | 'down' | 'left' | 'right') => void;
  onHardButton: (target: HmiScreen | 'back') => void;
  onVolumeDelta: (delta: number) => void;
  onToggleMute: () => void;
  onSetGear: (gear: GearState) => void;
  onSetSteeringAngle: (deg: number) => void;
  onToggleHeadlights: () => void;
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

export const SimulatorView: React.FC<SimulatorViewProps> = ({
  hmi,
  telemetry,
  dirtyRects,
  bootActive,
  bootStageIndex,
  bootStages,
  bootElapsedMs,
  usableRamMb,
  estimatedBootMs,
  onSkipBoot,
  onSelectScreen,
  onChangeFocus,
  onRotate,
  onPressCenter,
  onTilt,
  onHardButton,
  onVolumeDelta,
  onToggleMute,
  onSetGear,
  onSetSteeringAngle,
  onToggleHeadlights,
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
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[24px] font-bold tracking-tight text-[#F1F5F9]">
          Trình mô phỏng 800×480 & HMI Commander
        </h1>
        <p className="text-[14px] text-[#94A3B8]">
          {HARDWARE_SPECS.model} · {HARDWARE_SPECS.firmware} · {HARDWARE_SPECS.soc} · Slint DRM/KMS
        </p>
      </div>

      {/* Main split: 800x480 screen + Physical HMI Commander */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <div className="xl:col-span-8 flex flex-col gap-3">
          <div className="rounded-2xl border border-[#1F2937] bg-[#0F141D] p-4 sm:p-5">
            <Screen800x480
              hmi={hmi}
              telemetry={telemetry}
              dirtyRects={dirtyRects}
              bootActive={bootActive}
              bootStageIndex={bootStageIndex}
              bootStages={bootStages}
              bootElapsedMs={bootElapsedMs}
              onSkipBoot={onSkipBoot}
              onSelectScreen={onSelectScreen}
              onChangeFocus={onChangeFocus}
              onSetAudioSource={onSetAudioSource}
              onStepStation={onStepStation}
              onTogglePlay={onTogglePlay}
              onStepTrack={onStepTrack}
              onTriggerIncomingCall={onTriggerIncomingCall}
              onAnswerCall={onAnswerCall}
              onEndCall={onEndCall}
              onSetProjectionProtocol={onSetProjectionProtocol}
              onConnectProjection={onConnectProjection}
              onDisconnectProjection={onDisconnectProjection}
              onMapZoom={onMapZoom}
              onMapPan={onMapPan}
              onUpdateSettings={onUpdateSettings}
              onBack={onBack}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[12px] text-[#94A3B8]">
            <span>Phím tắt: Mũi tên trái/phải để xoay · Enter chọn · Esc quay lại · R gài số lùi</span>
            <span className="font-mono tabular-nums">
              {HARDWARE_SPECS.display}
            </span>
          </div>
        </div>

        <div className="xl:col-span-4">
          <HmiCommander
            volume={hmi.volume}
            muted={hmi.muted}
            telemetry={telemetry}
            dirtyRectEnabled={hmi.settings.showDirtyRectOverlay}
            onRotate={onRotate}
            onPressCenter={onPressCenter}
            onTilt={onTilt}
            onHardButton={onHardButton}
            onVolumeDelta={onVolumeDelta}
            onToggleMute={onToggleMute}
            onSetGear={onSetGear}
            onSetSteeringAngle={onSetSteeringAngle}
            onToggleHeadlights={onToggleHeadlights}
            onToggleDirtyRect={() =>
              onUpdateSettings({ showDirtyRectOverlay: !hmi.settings.showDirtyRectOverlay })
            }
          />
        </div>
      </div>

      {/* Hardware summary row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 border-t border-[#1F2937] pt-6">
        <div>
          <p className="text-[12px] text-[#94A3B8]">RAM khả dụng (cấu hình)</p>
          <p className="mt-1 font-mono text-[20px] font-semibold tabular-nums text-[#F1F5F9]">
            {usableRamMb} / 1024 MB
          </p>
        </div>
        <div>
          <p className="text-[12px] text-[#94A3B8]">Khởi động ước tính</p>
          <p className="mt-1 font-mono text-[20px] font-semibold tabular-nums text-[#F1F5F9]">
            {(estimatedBootMs / 1000).toFixed(2)} giây
          </p>
        </div>
        <div>
          <p className="text-[12px] text-[#94A3B8]">GPU phần cứng</p>
          <p className="mt-1 text-[14px] font-medium text-[#E2E8F0]">Vivante GC2000 · GC355</p>
        </div>
        <div>
          <p className="text-[12px] text-[#94A3B8]">MCU phụ & Không dây</p>
          <p className="mt-1 text-[14px] font-medium text-[#E2E8F0]">Renesas V850 · WL18xx 2.4G</p>
        </div>
      </div>
    </div>
  );
};
