import React from 'react';
import { calculateBudget, HARDWARE_SPECS } from '../data/cmuKnowledge';
import type { BudgetConfig } from '../types/cmu';

interface BudgetViewProps {
  config: BudgetConfig;
  onChange: (patch: Partial<BudgetConfig>) => void;
  onReset: () => void;
  onRunBootPreview: () => void;
}

export const BudgetView: React.FC<BudgetViewProps> = ({
  config,
  onChange,
  onReset,
  onRunBootPreview,
}) => {
  const budget = calculateBudget(config);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#F1F5F9]">
            Ngân sách 1 GB RAM & Tiến trình Khởi động
          </h1>
          <p className="mt-1 text-[14px] text-[#94A3B8]">
            Mô phỏng phân bổ trên 1024 MB DDR3 vật lý (tương đương ~764 MB khả dụng trên CMU150 gốc) và tốc độ tới khung hình đầu tiên.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-[#1F2937] bg-[#121721] px-3.5 py-2 text-[13px] text-[#CBD5E1] hover:border-[#334155] cursor-pointer"
          >
            Mặc định
          </button>
          <button
            type="button"
            onClick={onRunBootPreview}
            className="rounded-lg bg-[#E11D48] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#BE123C] cursor-pointer"
          >
            Chạy thử khởi động
          </button>
        </div>
      </div>

      {/* Top KPI summary row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 border-y border-[#1F2937] py-5 tabular-nums">
        <div>
          <p className="text-[12px] text-[#94A3B8]">Tổng RAM khả dụng</p>
          <p className="mt-1 font-mono text-[22px] font-semibold text-[#F1F5F9]">
            {budget.usableRamMb} MB
          </p>
          <p className="text-[11px] text-[#64748B]">Gốc linux: ~{HARDWARE_SPECS.stockUsableRamMb} MB</p>
        </div>
        <div>
          <p className="text-[12px] text-[#94A3B8]">Rust đang sử dụng</p>
          <p
            className={`mt-1 font-mono text-[22px] font-semibold ${
              budget.isOverBudget ? 'text-[#F87171]' : 'text-[#F1F5F9]'
            }`}
          >
            {budget.rustUsedMb} MB
          </p>
          <p className="text-[11px] text-[#64748B]">
            {budget.isOverBudget ? 'Vượt ngưỡng khả dụng' : 'Trong giới hạn an toàn'}
          </p>
        </div>
        <div>
          <p className="text-[12px] text-[#94A3B8]">RAM trống dự phòng</p>
          <p className="mt-1 font-mono text-[22px] font-semibold text-[#4ADE80]">
            {budget.freeRamMb} MB
          </p>
          <p className="text-[11px] text-[#64748B]">Dự phòng bản đồ & audio</p>
        </div>
        <div>
          <p className="text-[12px] text-[#94A3B8]">Ước tính khung hình đầu</p>
          <p className="mt-1 font-mono text-[22px] font-semibold text-[#F1F5F9]">
            {(budget.totalBootMs / 1000).toFixed(2)}s
          </p>
          <p className="text-[11px] text-[#64748B]">
            So với OS gốc ~{(budget.stockBootMs / 1000).toFixed(1)}s
          </p>
        </div>
      </div>

      {/* Stacked 1024 MB DDR3 allocation bar */}
      <div className="rounded-xl border border-[#1F2937] bg-[#121721] p-5 space-y-4">
        <div className="flex items-center justify-between text-[13px]">
          <span className="font-semibold text-[#F1F5F9]">Bản đồ phân bổ 1024 MB DDR3</span>
          <span className="font-mono text-[12px] text-[#94A3B8] tabular-nums">
            0x1000_0000 → 0x4FFF_FFFF
          </span>
        </div>
        <div className="flex h-10 w-full overflow-hidden rounded-lg border border-[#263142] bg-[#0B0E14]">
          {budget.segments
            .filter((s) => s.mb > 0)
            .map((seg) => {
              const pct = Math.max(0.8, (seg.mb / HARDWARE_SPECS.physicalRamMb) * 100);
              return (
                <div
                  key={seg.key}
                  style={{ width: `${pct}%`, backgroundColor: seg.color }}
                  title={`${seg.label}: ${seg.mb} MB`}
                  className="h-full border-r border-[#0B0E14]/60 transition-all duration-200"
                />
              );
            })}
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4 text-[12px] tabular-nums">
          {budget.segments.map((seg) => (
            <div key={seg.key} className="flex items-center justify-between border-b border-[#1F2937]/60 pb-1.5">
              <div className="flex items-center gap-2 text-[#CBD5E1]">
                <span
                  className="h-2.5 w-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="truncate">{seg.label}</span>
              </div>
              <span className="font-mono font-medium text-[#F1F5F9]">{seg.mb} MB</span>
            </div>
          ))}
        </div>
      </div>

      {/* Controls + Boot timeline */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <div className="xl:col-span-5 rounded-xl border border-[#1F2937] bg-[#121721] p-5 space-y-5">
          <h2 className="text-[16px] font-semibold text-[#F1F5F9]">Tùy chỉnh cấu hình đích</h2>

          <div>
            <p className="mb-2 text-[12px] text-[#94A3B8]">Bộ kết xuất đồ họa Slint</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange({ renderer: 'software_dirty_rect' })}
                className={`rounded-lg border px-3 py-2.5 text-left text-[12px] cursor-pointer ${
                  config.renderer === 'software_dirty_rect'
                    ? 'border-[#E11D48] bg-[#E11D48]/12 text-white'
                    : 'border-[#1F2937] bg-[#0B0E14] text-[#CBD5E1]'
                }`}
              >
                <p className="font-semibold">Software (dirty-rect)</p>
                <p className="mt-0.5 text-[11px] text-[#94A3B8]">Ổn định, không cần driver GPU</p>
              </button>
              <button
                type="button"
                onClick={() => onChange({ renderer: 'etnaviv_gles2' })}
                className={`rounded-lg border px-3 py-2.5 text-left text-[12px] cursor-pointer ${
                  config.renderer === 'etnaviv_gles2'
                    ? 'border-[#E11D48] bg-[#E11D48]/12 text-white'
                    : 'border-[#1F2937] bg-[#0B0E14] text-[#CBD5E1]'
                }`}
              >
                <p className="font-semibold">GPU Etnaviv / GLES2</p>
                <p className="mt-0.5 text-[11px] text-[#94A3B8]">Tốn thêm CMA & driver</p>
              </button>
            </div>
          </div>

          <div className="space-y-4 text-[12px] tabular-nums">
            <div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Bộ đệm bản đồ ngoại tuyến</span>
                <span className="font-mono text-[#F1F5F9]">{config.mapCacheMb} MB</span>
              </div>
              <input
                type="range"
                min={16}
                max={192}
                step={8}
                value={config.mapCacheMb}
                onChange={(e) => onChange({ mapCacheMb: Number(e.target.value) })}
                className="mt-2 w-full accent-[#E11D48]"
              />
            </div>

            <div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Bộ đệm video Android Auto / CarPlay</span>
                <span className="font-mono text-[#F1F5F9]">{config.projectionBufferMb} MB</span>
              </div>
              <input
                type="range"
                min={16}
                max={160}
                step={8}
                value={config.projectionBufferMb}
                onChange={(e) => onChange({ projectionBufferMb: Number(e.target.value) })}
                className="mt-2 w-full accent-[#E11D48]"
              />
            </div>

            <div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Pool âm thanh & Radio/BT</span>
                <span className="font-mono text-[#F1F5F9]">{config.mediaAudioPoolMb} MB</span>
              </div>
              <input
                type="range"
                min={8}
                max={96}
                step={8}
                value={config.mediaAudioPoolMb}
                onChange={(e) => onChange({ mediaAudioPoolMb: Number(e.target.value) })}
                className="mt-2 w-full accent-[#E11D48]"
              />
            </div>
          </div>

          <div className="space-y-2.5 border-t border-[#1F2937] pt-4 text-[13px]">
            {[
              { key: 'doubleBuffer' as const, label: 'Double-buffer 800×480 (chống xé hình)' },
              { key: 'serialDebugLog' as const, label: 'Bộ đệm log UART1 nối tiếp' },
              { key: 'enableV850Watchdog' as const, label: 'Dịch vụ CAN & Watchdog Renesas V850' },
              { key: 'enableWifiBtStack' as const, label: 'Stack Wi-Fi / Bluetooth TI WL18xx' },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-[#CBD5E1]">{item.label}</span>
                <input
                  type="checkbox"
                  checked={config[item.key]}
                  onChange={(e) => onChange({ [item.key]: e.target.checked })}
                  className="h-4 w-4 accent-[#E11D48]"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="xl:col-span-7 rounded-xl border border-[#1F2937] bg-[#121721] p-5 space-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[16px] font-semibold text-[#F1F5F9]">Tiến trình khởi động ước tính</h2>
            <span className="font-mono text-[12px] text-[#E11D48] tabular-nums">
              Tổng: {budget.totalBootMs} ms
            </span>
          </div>

          <div className="space-y-4">
            {budget.bootStages.map((stage) => {
              const leftPct = (stage.startMs / Math.max(budget.totalBootMs, 1)) * 100;
              const widthPct = Math.max(4, (stage.durationMs / Math.max(budget.totalBootMs, 1)) * 100);
              return (
                <div key={stage.id} className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-[13px]">
                    <div>
                      <span className="font-medium text-[#F1F5F9]">{stage.label}</span>
                      <span className="ml-2 text-[12px] text-[#64748B]">{stage.subsystem}</span>
                    </div>
                    <span className="font-mono text-[12px] text-[#CBD5E1] tabular-nums">
                      {stage.durationMs} ms
                    </span>
                  </div>
                  <div className="relative h-5 w-full overflow-hidden rounded bg-[#0B0E14]">
                    <div
                      className="absolute top-0 bottom-0 rounded bg-[#E11D48] transition-all duration-200"
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#94A3B8]">{stage.detail}</p>
                </div>
              );
            })}
          </div>

          <div className="border-t border-[#1F2937] pt-4 text-[12px] text-[#94A3B8] leading-relaxed">
            Các con số trên mang tính mô hình ước lượng kỹ thuật cho nhân ARMv7 tối giản không chạy trình duyệt Opera 12;
            thời gian thực tế phụ thuộc vào tốc độ đọc eMMC, cấu hình PLL và việc có phải đợi chip phụ V850 phản hồi hay không.
          </div>
        </div>
      </div>
    </div>
  );
};
