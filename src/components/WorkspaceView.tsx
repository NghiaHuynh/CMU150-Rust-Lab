import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode } from 'lucide-react';
import { calculateBudget, HARDWARE_SPECS } from '../data/cmuKnowledge';
import { generateWorkspaceFiles } from '../data/workspaceGenerator';
import type { BudgetConfig, TargetProfile } from '../types/cmu';

interface WorkspaceViewProps {
  config: BudgetConfig;
  onOpenGuide?: () => void;
}

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({ config, onOpenGuide }) => {
  const [profile, setProfile] = useState<TargetProfile>('linux30_musl');
  const files = useMemo(
    () => generateWorkspaceFiles(config, profile),
    [config, profile],
  );
  const [activeId, setActiveId] = useState(files[0].id);
  const [copied, setCopied] = useState(false);

  // Reset selected file when switching profile so the first relevant file opens cleanly
  useEffect(() => {
    setActiveId(files[0].id);
  }, [profile, files]);

  const activeFile = files.find((f) => f.id === activeId) ?? files[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadFile = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.path.split('/').pop() ?? 'file.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJsonReport = () => {
    const payload = {
      target: HARDWARE_SPECS,
      profile,
      config,
      budget: calculateBudget(config),
      files: files.map((f) => ({ path: f.path, content: f.content })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      profile === 'linux30_musl'
        ? 'cmu150-rust-musl-linux30.json'
        : 'cmu150-rust-baremetal-blueprint.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadProjectScript = () => {
    const folder =
      profile === 'linux30_musl' ? 'cmu150-shell-musl' : 'cmu150-rust-baremetal';
    const parts: string[] = [
      '#!/usr/bin/env bash',
      'set -euo pipefail',
      `mkdir -p "${folder}"`,
      `cd "${folder}"`,
      '',
    ];
    for (const file of files) {
      const slashIdx = file.path.lastIndexOf('/');
      if (slashIdx > 0) {
        parts.push(`mkdir -p "${file.path.slice(0, slashIdx)}"`);
      }
      parts.push(`cat <<'__CMU_EOF__' > "${file.path}"`);
      parts.push(file.content);
      parts.push('__CMU_EOF__');
      if (file.path.endsWith('.sh')) {
        parts.push(`chmod +x "${file.path}"`);
      }
      parts.push('');
    }
    parts.push(`echo "Da tao xong du an trong ./${folder}"`);
    const blob = new Blob([parts.join('\n')], { type: 'text/x-shellscript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `create-${folder}.sh`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#F1F5F9]">
            Gói Workspace Rust & Cấu hình biên dịch
          </h1>
          <p className="mt-1 text-[14px] text-[#94A3B8]">
            Chuyển đổi giữa cấu hình nạp thực tế trên Linux 3.0.35 (musl tĩnh) và kiến trúc bare-metal no_std toàn phần.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg border border-[#1F2937] bg-[#121721] p-1">
            <button
              type="button"
              onClick={() => setProfile('linux30_musl')}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium whitespace-nowrap cursor-pointer ${
                profile === 'linux30_musl'
                  ? 'bg-[#E11D48] text-white'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              Linux 3.0.35 + musl tĩnh
            </button>
            <button
              type="button"
              onClick={() => setProfile('baremetal_full')}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium whitespace-nowrap cursor-pointer ${
                profile === 'baremetal_full'
                  ? 'bg-[#E11D48] text-white'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              Bare-metal no_std
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadProjectScript}
            className="flex items-center gap-2 rounded-lg bg-[#E11D48] px-3.5 py-2 text-[13px] font-medium text-white hover:bg-[#BE123C] whitespace-nowrap cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Tải gói tạo dự án (.sh)</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJsonReport}
            className="flex items-center gap-2 rounded-lg border border-[#334155] bg-[#121721] px-3.5 py-2 text-[13px] font-medium text-[#F1F5F9] hover:border-[#E11D48] whitespace-nowrap cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Xuất JSON</span>
          </button>
        </div>
      </div>

      {/* Contextual summary strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1F2937] bg-[#0F141D] px-4 py-3 text-[12px] text-[#CBD5E1]">
        <span>
          {profile === 'linux30_musl'
            ? 'Mục tiêu: armv7-unknown-linux-musleabihf · Dùng được trên CMU150 OS 59.00.545 (qua UART → SSH, chạy từ USB, xuất /dev/fb0).'
            : 'Mục tiêu: armv7a-none-eabihf · Dùng cho bo mạch dev i.MX6 mở khóa (HAB Open), không nạp thẳng lên CMU150 gốc.'}
        </span>
        <div className="flex items-center gap-4">
          <span className="font-mono text-[#94A3B8] tabular-nums">
            800×480 · {config.doubleBuffer ? 'Double buffer' : 'Single buffer'}
          </span>
          {onOpenGuide && profile === 'linux30_musl' && (
            <button
              type="button"
              onClick={onOpenGuide}
              className="font-medium text-[#E11D48] hover:text-[#FDA4AF] whitespace-nowrap cursor-pointer"
            >
              Mở trình tạo gói theo bước →
            </button>
          )}
        </div>
      </div>

      {profile === 'linux30_musl' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 border-y border-[#1F2937] py-4 text-[13px]">
          <div>
            <p className="font-semibold text-[#F1F5F9]">01. Giữ nguyên nền gốc</p>
            <p className="mt-1 text-[12px] text-[#94A3B8]">
              Không đụng SPI-NOR, U-Boot, Linux 3.0.35, watchdog Renesas V850 hay Camera lùi gốc.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#F1F5F9]">02. Biên dịch tĩnh & chép vào USB</p>
            <p className="mt-1 text-[12px] text-[#94A3B8]">
              Chạy scripts/build-and-stage.sh rồi chép binary cùng file rỗng cmu150-rust.enable lên USB.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#F1F5F9]">03. Về zin tức thì</p>
            <p className="mt-1 text-[12px] text-[#94A3B8]">
              Bấm nút Ve Mazda goc trên màn hình 800×480 hoặc rút USB để tự thoát sạch về OS cũ.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <div className="xl:col-span-4 rounded-xl border border-[#1F2937] bg-[#121721] divide-y divide-[#1F2937]">
          {files.map((file) => {
            const active = file.id === activeFile.id;
            return (
              <button
                key={file.id}
                type="button"
                onClick={() => setActiveId(file.id)}
                className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors cursor-pointer ${
                  active ? 'bg-[#E11D48]/12' : 'hover:bg-[#171D2A]'
                }`}
              >
                <FileCode
                  className={`mt-0.5 h-4 w-4 shrink-0 ${active ? 'text-[#E11D48]' : 'text-[#64748B]'}`}
                />
                <div className="min-w-0">
                  <p className="truncate font-mono text-[13px] font-medium text-[#F1F5F9]">
                    {file.path}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#94A3B8]">{file.description}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="xl:col-span-8 rounded-xl border border-[#1F2937] bg-[#121721] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F2937] px-4 py-3">
            <div>
              <p className="font-mono text-[13px] font-semibold text-[#F1F5F9]">{activeFile.path}</p>
              <p className="text-[11px] text-[#94A3B8]">{activeFile.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 rounded-md border border-[#1F2937] bg-[#0B0E14] px-3 py-1.5 text-[12px] text-[#CBD5E1] hover:border-[#E11D48] cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#4ADE80]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Đã sao chép' : 'Sao chép'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadFile}
                className="flex items-center gap-1.5 rounded-md border border-[#1F2937] bg-[#0B0E14] px-3 py-1.5 text-[12px] text-[#CBD5E1] hover:border-[#E11D48] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Tải tệp</span>
              </button>
            </div>
          </div>

          <pre className="overflow-x-auto bg-[#0B0E14] p-5 font-mono text-[12px] leading-relaxed text-[#E2E8F0]">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
