import React, { useState } from 'react';
import { Check, Copy, Globe, MonitorDown, ShieldAlert } from 'lucide-react';
import { HARDWARE_SPECS } from '../data/cmuKnowledge';

const GITHUB_DESCRIPTION =
  'Interactive 800×480 HMI simulator, Rust/Slint architecture workbench, and GitHub Actions ARMv7 static musl builder for Mazda Connect CMU150 (OS 59.00.545 4A N).';

const GITHUB_TOPICS =
  'mazda-connect, cmu150, rust, slint, imx6, armv7, musl, automotive-hmi, drm-kms, github-actions';

const README_LANGS = [
  { file: 'README.md', label: 'English', note: 'Tài liệu chính mặc định trên GitHub' },
  { file: 'README.vi.md', label: 'Tiếng Việt', note: 'Đầy đủ tính năng & lưu ý Mazda 2 2018' },
  { file: 'README.zh-CN.md', label: '简体中文', note: 'Bản dịch tiếng Trung giản thể' },
  { file: 'README.ja.md', label: '日本語', note: 'Bản dịch tiếng Nhật' },
  { file: 'README.es.md', label: 'Español', note: 'Bản dịch tiếng Tây Ban Nha' },
];

export const AboutView: React.FC = () => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold tracking-tight text-[#F1F5F9]">
          Giới thiệu (About) & README GitHub
        </h1>
        <p className="mt-1 text-[14px] text-[#94A3B8]">
          Thông tin tổng quan về CMU150 Rust Lab, siêu dữ liệu dán nhanh vào mục About trên GitHub và danh sách README 5 ngôn ngữ.
        </p>
      </div>

      {/* Hardware & Scope overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 rounded-xl border border-[#1F2937] bg-[#121721] p-6 space-y-4">
          <h2 className="text-[17px] font-semibold text-[#F1F5F9]">Về dự án này</h2>
          <p className="text-[14px] leading-relaxed text-[#CBD5E1]">
            <strong className="text-white">CMU150 Rust Lab</strong> là bàn thiết kế kiến trúc và trình mô phỏng
            màn hình <span className="font-mono text-[#E2E8F0]">800×480</span> dành cho đầu giải trí{' '}
            <strong className="text-white">{HARDWARE_SPECS.model}</strong> ({HARDWARE_SPECS.firmware}). Ứng dụng giúp
            đánh giá tính khả thi kỹ thuật của Rust/Slint trên nền NXP i.MX6 Dual (ARMv7), mô phỏng tương tác cụm núm xoay HMI Commander, tính toán ngân sách 1 GB DDR3 và sinh sẵn gói biên dịch tĩnh ARMv7 qua GitHub Actions.
          </p>

          <div className="flex items-start gap-3 rounded-lg border border-[#D97706]/30 bg-[#D97706]/8 p-3.5 text-[13px] text-[#FDE68A]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
            <p className="leading-relaxed">
              Dự án mang tính nghiên cứu và thử nghiệm độc lập. Trên đầu xe nguyên bản có khóa bảo mật{' '}
              <strong>NXP HAB (Closed)</strong>, hướng triển khai thực tế là chạy song song userspace{' '}
              <span className="font-mono">musl</span> tĩnh từ USB và luôn giữ nguyên hệ thống Camera lùi, watchdog Renesas V850 gốc.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-[#1F2937] pt-4 text-[12px]">
            <div>
              <p className="text-[#94A3B8]">Phần cứng mục tiêu</p>
              <p className="mt-1 font-medium text-[#F1F5F9]">{HARDWARE_SPECS.soc}</p>
            </div>
            <div>
              <p className="text-[#94A3B8]">Giấy phép</p>
              <p className="mt-1 font-mono font-medium text-[#F1F5F9]">Apache-2.0</p>
            </div>
            <div>
              <p className="text-[#94A3B8]">Firmware đối chiếu</p>
              <p className="mt-1 font-mono font-medium text-[#F1F5F9]">{HARDWARE_SPECS.firmware}</p>
            </div>
            <div>
              <p className="text-[#94A3B8]">Công nghệ giao diện đích</p>
              <p className="mt-1 font-medium text-[#F1F5F9]">Rust · Slint (DRM/KMS & /dev/fb0)</p>
            </div>
          </div>
        </div>

        {/* GitHub About quick copy panel */}
        <div className="lg:col-span-5 rounded-xl border border-[#1F2937] bg-[#121721] p-6 space-y-5">
          <h2 className="text-[17px] font-semibold text-[#F1F5F9]">Dán nhanh vào GitHub About</h2>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[#94A3B8]">Description</span>
              <button
                type="button"
                onClick={() => handleCopy('desc', GITHUB_DESCRIPTION)}
                className="flex items-center gap-1.5 text-[#CBD5E1] hover:text-white cursor-pointer"
              >
                {copiedKey === 'desc' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#4ADE80]" />
                    <span className="text-[#4ADE80]">Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Sao chép</span>
                  </>
                )}
              </button>
            </div>
            <p className="rounded-lg border border-[#1F2937] bg-[#0B0E14] p-3 text-[12px] leading-relaxed text-[#E2E8F0]">
              {GITHUB_DESCRIPTION}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[#94A3B8]">Topics</span>
              <button
                type="button"
                onClick={() => handleCopy('topics', GITHUB_TOPICS)}
                className="flex items-center gap-1.5 text-[#CBD5E1] hover:text-white cursor-pointer"
              >
                {copiedKey === 'topics' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#4ADE80]" />
                    <span className="text-[#4ADE80]">Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Sao chép</span>
                  </>
                )}
              </button>
            </div>
            <p className="rounded-lg border border-[#1F2937] bg-[#0B0E14] p-3 font-mono text-[12px] leading-relaxed text-[#E2E8F0]">
              {GITHUB_TOPICS}
            </p>
          </div>
        </div>
      </div>

      {/* Windows Tauri v2 .exe installer panel */}
      <div className="rounded-xl border border-[#1F2937] bg-[#121721] p-6 space-y-3">
        <div className="flex items-center gap-2">
          <MonitorDown className="h-4 w-4 text-[#E11D48]" />
          <h2 className="text-[15px] font-semibold text-[#F1F5F9]">
            Bộ cài Windows (.exe · Tauri v2 NSIS)
          </h2>
        </div>
        <p className="text-[13px] leading-relaxed text-[#CBD5E1]">
          Dự án đã kèm sẵn cấu hình <span className="font-mono text-[#E2E8F0]">src-tauri/</span> và workflow{' '}
          <span className="font-mono text-[#E2E8F0]">.github/workflows/build-windows-exe.yml</span> để biên dịch bộ cài{' '}
          <span className="font-mono text-[#E2E8F0]">Setup.exe</span> nhỏ gọn trên <span className="font-mono text-[#E2E8F0]">windows-latest</span>{' '}
          (cài theo người dùng, không cần quyền Admin).
        </p>
        <ol className="list-decimal space-y-1.5 pl-5 text-[13px] text-[#94A3B8]">
          <li>Đồng bộ repo lên GitHub (gồm <span className="font-mono text-[#CBD5E1]">src-tauri/</span> và <span className="font-mono text-[#CBD5E1]">.github/workflows/build-windows-exe.yml</span>).</li>
          <li>Mở tab <strong className="text-[#E2E8F0]">Actions</strong> → chọn <strong className="text-[#E2E8F0]">Build Windows EXE (Tauri v2)</strong> → bấm <strong className="text-[#E2E8F0]">Run workflow</strong>.</li>
          <li>Tải Artifact <span className="font-mono text-[#E2E8F0]">CMU150-Rust-Lab-Setup-Windows</span>, giải nén và chạy file <span className="font-mono text-[#E2E8F0]">*-setup.exe</span>.</li>
        </ol>
      </div>

      {/* Multilingual README files overview */}
      <div className="rounded-xl border border-[#1F2937] bg-[#121721] overflow-hidden">
        <div className="flex items-center gap-2 border-b border-[#1F2937] px-5 py-3.5">
          <Globe className="h-4 w-4 text-[#E11D48]" />
          <h2 className="text-[15px] font-semibold text-[#F1F5F9]">
            Các tệp README đa ngôn ngữ đã tạo trong repo
          </h2>
        </div>
        <div className="divide-y divide-[#1F2937]">
          {README_LANGS.map((item) => (
            <div
              key={item.file}
              className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-[13px]"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-[#F1F5F9]">{item.file}</span>
                <span className="text-[#94A3B8]">·</span>
                <span className="font-medium text-[#CBD5E1]">{item.label}</span>
              </div>
              <span className="text-[12px] text-[#94A3B8]">{item.note}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
