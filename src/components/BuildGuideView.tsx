import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Car,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Map as MapIcon,
  MonitorPlay,
  Music,
  RotateCcw,
  Smartphone,
  Video,
} from 'lucide-react';
import {
  DEFAULT_WIZARD_SELECTIONS,
  generateCustomBundle,
  generateGithubWorkflowYaml,
  getFeatureMeta,
  type WizardFeatureId,
  type WizardHostOs,
  type WizardPixelFormat,
  type WizardSelections,
  type WizardTarget,
  type WizardTheme,
} from '../data/customBundleGenerator';
import { useLocalStorageState } from '../hooks/useLocalStorageState';
import type { BudgetConfig } from '../types/cmu';

interface BuildGuideViewProps {
  config: BudgetConfig;
  onOpenWorkspace: () => void;
  onOpenSimulator?: () => void;
}

const FEATURE_OPTIONS: Array<{
  id: WizardFeatureId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'vehicle', icon: Car },
  { id: 'media', icon: Music },
  { id: 'map', icon: MapIcon },
  { id: 'camera', icon: Video },
  { id: 'projection', icon: Smartphone },
];

const STEP_LABELS = [
  'Chọn nền tảng',
  'Chọn tính năng',
  'Hiển thị & máy build',
  'Nhận gói hoàn chỉnh',
];

export const BuildGuideView: React.FC<BuildGuideViewProps> = ({
  onOpenWorkspace,
  onOpenSimulator,
}) => {
  const [step, setStep] = useState<number>(0);
  const [sel, setSel] = useLocalStorageState<WizardSelections>(
    'cmu150_wizard_v1',
    DEFAULT_WIZARD_SELECTIONS,
  );
  const [copiedCmd, setCopiedCmd] = useState(false);

  const bundle = useMemo(() => generateCustomBundle(sel), [sel]);

  const toggleFeature = (id: WizardFeatureId) => {
    setSel((prev) => {
      const exists = prev.features.includes(id);
      if (exists && prev.features.length === 1) {
        return prev; // Always keep at least 1 feature selected
      }
      return {
        ...prev,
        features: exists
          ? prev.features.filter((f) => f !== id)
          : [...prev.features, id],
      };
    });
  };

  const downloadProjectScript = () => {
    const parts: string[] = [
      '#!/usr/bin/env bash',
      'set -euo pipefail',
      `mkdir -p "${bundle.folderName}"`,
      `cd "${bundle.folderName}"`,
      '',
    ];
    for (const file of bundle.files) {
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
    parts.push(`echo "Da tao xong goi tuy chon trong ./${bundle.folderName}"`);
    parts.push(`echo "Chay lenh sau de tao thu muc dist-usb/: cd ${bundle.folderName} && ./build-now.sh"`);

    const blob = new Blob([parts.join('\n')], { type: 'text/x-shellscript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `create-${bundle.folderName}.sh`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadJsonSummary = () => {
    const payload = {
      selections: sel,
      folderName: bundle.folderName,
      files: bundle.files.map((f) => ({ path: f.path, content: f.content })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${bundle.folderName}-config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyRunCmd = async () => {
    try {
      await navigator.clipboard.writeText(bundle.oneLineRunCmd);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      setCopiedCmd(false);
    }
  };

  const downloadWorkflowYaml = () => {
    const yaml = generateGithubWorkflowYaml(sel.target);
    const blob = new Blob([yaml], { type: 'text/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'build-armv7.yml';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#F1F5F9]">
            Trình tạo gói Rust theo từng bước
          </h1>
          <p className="mt-1 text-[14px] text-[#94A3B8]">
            Chỉ cần bấm chọn theo nhu cầu — xong bước cuối sẽ tự xuất đúng bộ gói Mazda 2 bạn muốn.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSel(DEFAULT_WIZARD_SELECTIONS);
            setStep(0);
          }}
          className="flex items-center gap-1.5 rounded-lg border border-[#1F2937] bg-[#121721] px-3 py-1.5 text-[12px] text-[#CBD5E1] hover:border-[#E11D48] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Chọn lại từ đầu</span>
        </button>
      </div>

      {/* Interactive Step Indicator */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEP_LABELS.map((label, idx) => {
          const active = step === idx;
          const done = step > idx;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[#E11D48] bg-[#E11D48]/12 text-white'
                  : done
                    ? 'border-[#16A34A]/40 bg-[#121721] text-[#E2E8F0]'
                    : 'border-[#1F2937] bg-[#121721] text-[#94A3B8] hover:border-[#334155]'
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold ${
                  active
                    ? 'bg-[#E11D48] text-white'
                    : done
                      ? 'bg-[#16A34A]/20 text-[#4ADE80]'
                      : 'bg-[#1E293B] text-[#94A3B8]'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </span>
              <span className="truncate text-[13px] font-medium">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Step Canvas */}
      <div className="rounded-xl border border-[#1F2937] bg-[#121721] p-6 space-y-6">
        {/* STEP 1: Target Platform */}
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-[18px] font-semibold text-[#F1F5F9]">
                Bạn muốn chạy gói Rust trên đâu?
              </h2>
              <p className="mt-1 text-[13px] text-[#94A3B8]">
                Chọn 1 phương án — cấu hình biên dịch và file xuất ra sẽ tự thay đổi theo lựa chọn này.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {(
                [
                  {
                    id: 'mazda2_usb_musl' as WizardTarget,
                    title: 'Mazda 2 2018 · Chạy từ USB (Khuyên dùng)',
                    meta: 'OS 59.00.545 4A N · Linux 3.0.35 + musl tĩnh',
                    desc: 'Giữ nguyên U-Boot, kernel, Camera lùi và Renesas V850 gốc. Rút USB hoặc bấm thoát là tự về zin 100%.',
                  },
                  {
                    id: 'imx6_dev_baremetal' as WizardTarget,
                    title: 'Bo mạch dev i.MX6 mở khóa (HAB Open)',
                    meta: 'Rust no_std toàn phần · Bootloader + Kernel + Slint',
                    desc: 'Dành cho nghiên cứu thay toàn bộ từ Bootloader đến giao diện trên bo mạch mở khóa chữ ký.',
                  },
                ] as const
              ).map((opt) => {
                const active = sel.target === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSel((prev) => ({ ...prev, target: opt.id }))}
                    className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#E11D48] bg-[#E11D48]/10'
                        : 'border-[#1F2937] bg-[#0B0E14] hover:border-[#334155]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[15px] font-semibold text-[#F1F5F9]">{opt.title}</p>
                        {active && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#E11D48]" />}
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">{opt.meta}</p>
                      <p className="mt-3 text-[13px] leading-relaxed text-[#CBD5E1]">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: Features */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-[18px] font-semibold text-[#F1F5F9]">
                Chọn các tính năng muốn có trong màn hình 800×480
              </h2>
              <p className="mt-1 text-[13px] text-[#94A3B8]">
                Có thể chọn nhiều mục. Giao diện Slint xuất ra sẽ tự sinh đúng các tab bạn bấm chọn.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURE_OPTIONS.map(({ id, icon: Icon }) => {
                const meta = getFeatureMeta(id);
                const selected = sel.features.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleFeature(id)}
                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#E11D48] bg-[#E11D48]/10'
                        : 'border-[#1F2937] bg-[#0B0E14] hover:border-[#334155]'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        selected ? 'bg-[#E11D48] text-white' : 'bg-[#171D2A] text-[#94A3B8]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[14px] font-semibold text-[#F1F5F9]">{meta.label}</p>
                        {selected && <Check className="h-4 w-4 shrink-0 text-[#E11D48]" />}
                      </div>
                      <p className="mt-1 text-[12px] text-[#94A3B8]">{meta.shortNote}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: Display & Host Machine */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-[18px] font-semibold text-[#F1F5F9]">
                Chọn kiểu hiển thị & máy tính của bạn
              </h2>
              <p className="mt-1 text-[13px] text-[#94A3B8]">
                Chọn nhanh để gói tải về khớp sẵn định dạng màn hình và hệ điều hành máy bạn.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2.5">
                <p className="text-[13px] font-medium text-[#E2E8F0]">Định dạng màu /dev/fb0</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'bgra32' as WizardPixelFormat, title: '32-bit BGRA', note: 'Phổ biến trên CMU150' },
                      { id: 'rgb565' as WizardPixelFormat, title: '16-bit RGB565', note: 'Nhẹ RAM hơn' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSel((prev) => ({ ...prev, pixelFormat: opt.id }))}
                      className={`rounded-lg border p-3 text-left cursor-pointer ${
                        sel.pixelFormat === opt.id
                          ? 'border-[#E11D48] bg-[#E11D48]/10 text-white'
                          : 'border-[#1F2937] bg-[#0B0E14] text-[#CBD5E1] hover:border-[#334155]'
                      }`}
                    >
                      <p className="font-mono text-[13px] font-semibold">{opt.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#94A3B8]">{opt.note}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-[13px] font-medium text-[#E2E8F0]">Giao diện màn hình</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'dark_kodo' as WizardTheme, title: 'Tối Kodo', note: 'Dễ nhìn ban đêm' },
                      { id: 'auto_lights' as WizardTheme, title: 'Theo đèn xe', note: 'Sẵn móc nối V850' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSel((prev) => ({ ...prev, theme: opt.id }))}
                      className={`rounded-lg border p-3 text-left cursor-pointer ${
                        sel.theme === opt.id
                          ? 'border-[#E11D48] bg-[#E11D48]/10 text-white'
                          : 'border-[#1F2937] bg-[#0B0E14] text-[#CBD5E1] hover:border-[#334155]'
                      }`}
                    >
                      <p className="text-[13px] font-semibold">{opt.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#94A3B8]">{opt.note}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-[13px] font-medium text-[#E2E8F0]">Máy tính bạn đang dùng</p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'windows_wsl' as WizardHostOs, label: 'Windows (WSL2)' },
                      { id: 'linux' as WizardHostOs, label: 'Linux' },
                      { id: 'macos' as WizardHostOs, label: 'macOS' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSel((prev) => ({ ...prev, hostOs: opt.id }))}
                      className={`rounded-lg border px-2 py-2.5 text-[12px] font-medium cursor-pointer ${
                        sel.hostOs === opt.id
                          ? 'border-[#E11D48] bg-[#E11D48]/10 text-white'
                          : 'border-[#1F2937] bg-[#0B0E14] text-[#CBD5E1] hover:border-[#334155]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-[13px] font-medium text-[#E2E8F0]">Bộ đệm khung hình</p>
                <button
                  type="button"
                  onClick={() => setSel((prev) => ({ ...prev, doubleBuffer: !prev.doubleBuffer }))}
                  className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-[13px] cursor-pointer ${
                    sel.doubleBuffer
                      ? 'border-[#E11D48] bg-[#E11D48]/10 text-white'
                      : 'border-[#1F2937] bg-[#0B0E14] text-[#CBD5E1]'
                  }`}
                >
                  <span>Double buffer (chống xé hình 800×480)</span>
                  <span className="font-mono text-[12px]">{sel.doubleBuffer ? 'BẬT' : 'TẮT'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Final Ready Package */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1F2937] pb-4">
              <div>
                <h2 className="flex items-center gap-2 text-[20px] font-bold text-[#F1F5F9]">
                  <CheckCircle2 className="h-5 w-5 text-[#4ADE80]" />
                  <span>Gói Rust của bạn đã sẵn sàng</span>
                </h2>
                <p className="mt-1 text-[13px] text-[#94A3B8]">
                  Toàn bộ {bundle.files.length} tệp trong <span className="font-mono text-[#E2E8F0]">{bundle.folderName}</span> đã được sinh khớp đúng với lựa chọn ở 3 bước trước.
                </p>
              </div>
            </div>

            {/* Summary grid */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-[12px]">
              <div>
                <p className="text-[#94A3B8]">Nền tảng</p>
                <p className="mt-1 font-medium text-[#F1F5F9]">
                  {sel.target === 'mazda2_usb_musl' ? 'Mazda 2 · USB musl' : 'i.MX6 dev · no_std'}
                </p>
              </div>
              <div>
                <p className="text-[#94A3B8]">Mục đã chọn</p>
                <p className="mt-1 font-medium text-[#F1F5F9]">
                  {sel.features.map((f) => getFeatureMeta(f).slintTitle).join(' · ')}
                </p>
              </div>
              <div>
                <p className="text-[#94A3B8]">Khung hình</p>
                <p className="mt-1 font-mono font-medium text-[#F1F5F9]">
                  800×480 · {sel.pixelFormat.toUpperCase()}
                </p>
              </div>
              <div>
                <p className="text-[#94A3B8]">Số tệp đóng gói</p>
                <p className="mt-1 font-mono font-medium text-[#F1F5F9]">
                  {bundle.files.length} tệp
                </p>
              </div>
            </div>

            {/* Primary download action row */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={downloadProjectScript}
                className="flex items-center gap-2 rounded-lg bg-[#E11D48] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#BE123C] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Tải gói hoàn chỉnh (.sh)</span>
              </button>

              <button
                type="button"
                onClick={downloadWorkflowYaml}
                className="flex items-center gap-2 rounded-lg border border-[#334155] bg-[#0B0E14] px-4 py-2.5 text-[13px] font-medium text-[#F1F5F9] hover:border-[#E11D48] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Tải riêng build-armv7.yml</span>
              </button>

              <button
                type="button"
                onClick={downloadJsonSummary}
                className="flex items-center gap-2 rounded-lg border border-[#1F2937] bg-[#0B0E14] px-4 py-2.5 text-[13px] text-[#CBD5E1] hover:border-[#E11D48] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>JSON</span>
              </button>

              {onOpenSimulator && (
                <button
                  type="button"
                  onClick={onOpenSimulator}
                  className="flex items-center gap-2 rounded-lg border border-[#1F2937] bg-[#0B0E14] px-4 py-2.5 text-[13px] text-[#CBD5E1] hover:border-[#E11D48] cursor-pointer"
                >
                  <MonitorPlay className="h-4 w-4" />
                  <span>Xem mô phỏng</span>
                </button>
              )}
            </div>

            {/* GitHub Actions zero-install cloud build panel */}
            <div className="rounded-xl border border-[#16A34A]/30 bg-[#0B0E14] p-4 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[14px] font-semibold text-[#F1F5F9]">
                  Build tự động trên GitHub Actions (không cần cài gì trên máy tính)
                </p>
                <span className="font-mono text-[11px] text-[#4ADE80]">
                  .github/workflows/build-armv7.yml
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-[12px]">
                <div className="rounded-lg border border-[#1F2937] bg-[#121721] p-3">
                  <p className="font-semibold text-[#F1F5F9]">1. Đẩy gói lên GitHub</p>
                  <p className="mt-1 text-[#94A3B8]">
                    Chạy file <span className="font-mono text-[#CBD5E1]">.sh</span> để tạo thư mục rồi đưa lên 1 repo GitHub mới của bạn (đã gồm sẵn file workflow).
                  </p>
                </div>
                <div className="rounded-lg border border-[#1F2937] bg-[#121721] p-3">
                  <p className="font-semibold text-[#F1F5F9]">2. Bấm Run workflow</p>
                  <p className="mt-1 text-[#94A3B8]">
                    Mở tab <strong className="text-[#E2E8F0]">Actions</strong> → chọn workflow ARMv7 → máy chủ Linux miễn phí tự biên dịch bằng <span className="font-mono text-[#CBD5E1]">cargo-zigbuild</span>.
                  </p>
                </div>
                <div className="rounded-lg border border-[#1F2937] bg-[#121721] p-3">
                  <p className="font-semibold text-[#F1F5F9]">3. Tải file chạy về USB</p>
                  <p className="mt-1 text-[#94A3B8]">
                    Tải Artifact <span className="font-mono text-[#4ADE80]">{sel.target === 'mazda2_usb_musl' ? 'cmu150-mazda2-usb' : 'cmu150-imx6-baremetal'}</span> (đã đóng gói sẵn binary ARMv7 tĩnh) và giải nén thẳng vào USB FAT32.
                  </p>
                </div>
              </div>
            </div>

            {/* Optional local build one-liner */}
            <div className="rounded-lg border border-[#1F2937] bg-[#0B0E14] overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#1F2937] px-3.5 py-2 text-[11px] text-[#94A3B8]">
                <span>Tùy chọn build trên máy riêng (nếu bạn có sẵn Rust + Zig)</span>
                <button
                  type="button"
                  onClick={copyRunCmd}
                  className="flex items-center gap-1.5 text-[#CBD5E1] hover:text-white cursor-pointer"
                >
                  {copiedCmd ? <Check className="h-3.5 w-3.5 text-[#4ADE80]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedCmd ? 'Đã sao chép' : 'Sao chép'}</span>
                </button>
              </div>
              <pre className="overflow-x-auto px-4 py-3 font-mono text-[12px] text-[#E2E8F0]">
                <code>{bundle.oneLineRunCmd}</code>
              </pre>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#94A3B8] border-t border-[#1F2937] pt-3">
              <span>
                Workflow đã cài sẵn <span className="font-mono text-[#CBD5E1]">mlugg/setup-zig@v2</span> và <span className="font-mono text-[#CBD5E1]">cargo-zigbuild</span> để xuất file ARMv7 tĩnh chuẩn cho Linux 3.0.35.
              </span>
              <button
                type="button"
                onClick={onOpenWorkspace}
                className="font-medium text-[#E11D48] hover:text-[#FDA4AF] whitespace-nowrap cursor-pointer"
              >
                Xem từng tệp →
              </button>
            </div>
          </div>
        )}

        {/* Footer Navigation Buttons */}
        <div className="flex items-center justify-between border-t border-[#1F2937] pt-4">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="flex items-center gap-2 rounded-lg border border-[#1F2937] bg-[#0B0E14] px-4 py-2 text-[13px] font-medium text-[#CBD5E1] hover:border-[#334155] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại</span>
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(3, s + 1))}
              className="flex items-center gap-2 rounded-lg bg-[#E11D48] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#BE123C] cursor-pointer"
            >
              <span>{step === 2 ? 'Tạo gói hoàn chỉnh' : 'Tiếp theo'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep(0)}
              className="text-[12px] text-[#94A3B8] hover:text-white cursor-pointer"
            >
              Chỉnh lại lựa chọn
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
