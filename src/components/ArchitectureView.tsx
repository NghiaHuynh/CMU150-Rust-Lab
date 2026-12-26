import React, { useState } from 'react';
import { AlertTriangle, Check, Copy } from 'lucide-react';
import { STACK_NODES } from '../data/cmuKnowledge';
import type { FeasibilityLevel } from '../types/cmu';

function statusColor(status: FeasibilityLevel) {
  if (status === 'feasible') return 'text-[#4ADE80]';
  if (status === 'hard') return 'text-[#FBBF24]';
  return 'text-[#F87171]';
}

export const ArchitectureView: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(STACK_NODES[0].id);
  const [copied, setCopied] = useState(false);

  const selected = STACK_NODES.find((n) => n.id === selectedId) ?? STACK_NODES[0];
  const layers = [4, 3, 2, 1] as const;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selected.codeSample);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold tracking-tight text-[#F1F5F9]">
          Kiến trúc Full-Stack Rust (Bootloader → Kernel → Slint)
        </h1>
        <p className="mt-1 text-[14px] text-[#94A3B8]">
          Chọn một khối trong 4 tầng để xem bus phần cứng, crate đề xuất, dung lượng RAM và mã Rust mẫu.
        </p>
      </div>

      {/* Warning banner — clean hairline style, no border-l-4 */}
      <div className="flex items-start gap-3 rounded-xl border border-[#DC2626]/35 bg-[#DC2626]/8 p-4 text-[13px] text-[#FECACA]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]" />
        <p className="leading-relaxed">
          <strong className="font-semibold text-white">Cảnh báo phần cứng trên OS 59.00.545 4A N:</strong>{' '}
          Bo mạch CMU150 khóa chữ ký <strong>NXP HAB (High Assurance Boot)</strong>. Các tầng Bootloader và Kernel Rust
          dưới đây cần được phát triển và kiểm thử trên <strong>bo mạch dev i.MX6 mở khóa</strong> trước khi đánh giá khả năng can thiệp đầu xe thật.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        {/* Left: 4-Layer Interactive Stack Diagram */}
        <div className="xl:col-span-6 space-y-4">
          {layers.map((layerNum) => {
            const nodes = STACK_NODES.filter((n) => n.layer === layerNum);
            const layerHeading = nodes[0]?.layerLabel ?? `Tầng ${layerNum}`;
            return (
              <div
                key={layerNum}
                className="rounded-xl border border-[#1F2937] bg-[#121721] p-4"
              >
                <p className="mb-3 text-[12px] font-medium text-[#94A3B8]">{layerHeading}</p>
                <div className={`grid gap-3 ${nodes.length > 1 ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
                  {nodes.map((node) => {
                    const active = node.id === selected.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedId(node.id)}
                        className={`flex flex-col justify-between rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#E11D48] bg-[#E11D48]/10'
                            : 'border-[#1F2937] bg-[#0B0E14] hover:border-[#334155]'
                        }`}
                      >
                        <div>
                          <p className="text-[14px] font-semibold text-[#F1F5F9]">{node.title}</p>
                          <p className="mt-1 text-[12px] text-[#94A3B8]">{node.subtitle}</p>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[11px] tabular-nums">
                          <span className={statusColor(node.status)}>{node.statusLabel}</span>
                          <span className="font-mono text-[#64748B]">
                            ~{node.ramEstimateMb} MB · {node.bootMs} ms
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Physical hardware base */}
          <div className="rounded-xl border border-[#1F2937] bg-[#0F141D] px-4 py-3 text-[12px] text-[#94A3B8]">
            <span className="font-semibold text-[#E2E8F0]">Phần cứng thật:</span>{' '}
            i.MX6 Dual Cortex-A9 (~996 MHz) · 1 GB DDR3 (~764 MB khả dụng) · Vivante GC2000 · Renesas V850 · TI WL18xx · SPI-NOR & eMMC
          </div>
        </div>

        {/* Right: Inspector Panel */}
        <div className="xl:col-span-6 rounded-xl border border-[#1F2937] bg-[#121721] p-6 space-y-5">
          <div className="border-b border-[#1F2937] pb-4">
            <p className="text-[12px] text-[#94A3B8]">{selected.layerLabel}</p>
            <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[20px] font-bold text-[#F1F5F9]">{selected.title}</h2>
              <span className={`text-[12px] font-medium ${statusColor(selected.status)}`}>
                {selected.statusLabel}
              </span>
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-[#CBD5E1]">{selected.summary}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-[12px] tabular-nums">
            <div>
              <p className="text-[#94A3B8]">Giao tiếp phần cứng</p>
              <p className="mt-1 font-medium text-[#F1F5F9]">{selected.hardwareBus}</p>
            </div>
            <div>
              <p className="text-[#94A3B8]">RAM ước tính</p>
              <p className="mt-1 font-mono font-medium text-[#F1F5F9]">~{selected.ramEstimateMb} MB</p>
            </div>
            <div>
              <p className="text-[#94A3B8]">Thời gian nạp</p>
              <p className="mt-1 font-mono font-medium text-[#F1F5F9]">{selected.bootMs} ms</p>
            </div>
          </div>

          <div className="text-[12px]">
            <p className="text-[#94A3B8]">Crate / Mục tiêu đề xuất</p>
            <p className="mt-1 font-mono text-[#E2E8F0]">
              {selected.crates.join(' · ')}
            </p>
          </div>

          <div>
            <p className="text-[12px] font-medium text-[#94A3B8]">Rủi ro & Lưu ý triển khai</p>
            <ul className="mt-2 space-y-1.5 text-[13px] text-[#CBD5E1] list-disc pl-5">
              {selected.risks.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-[12px]">
              <span className="font-mono text-[#94A3B8]">{selected.fileHint}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 rounded-md border border-[#1F2937] bg-[#0B0E14] px-2.5 py-1 text-[#CBD5E1] hover:border-[#E11D48] cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#4ADE80]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Đã sao chép' : 'Sao chép'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-[#1F2937] bg-[#0B0E14] p-4 font-mono text-[12px] leading-relaxed text-[#E2E8F0]">
              <code>{selected.codeSample}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
