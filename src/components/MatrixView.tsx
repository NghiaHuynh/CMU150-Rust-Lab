import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { FLASH_PATHS, HARDWARE_MATRIX } from '../data/cmuKnowledge';
import type { FeasibilityLevel, StrategyMode } from '../types/cmu';

function badgeStyle(level: FeasibilityLevel) {
  if (level === 'feasible') return 'text-[#4ADE80]';
  if (level === 'hard') return 'text-[#FBBF24]';
  return 'text-[#F87171]';
}

export const MatrixView: React.FC = () => {
  const [strategy, setStrategy] = useState<StrategyMode>('full_rust');
  const [filter, setFilter] = useState<'all' | FeasibilityLevel>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HARDWARE_MATRIX.filter((row) => {
      const level = strategy === 'full_rust' ? row.fullRustStatus : row.hybridStatus;
      if (filter !== 'all' && level !== filter) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.chipset.toLowerCase().includes(q) ||
        row.fw59Blocker.toLowerCase().includes(q) ||
        row.mitigation.toLowerCase().includes(q)
      );
    });
  }, [strategy, filter, query]);

  const counts = useMemo(() => {
    const out = { feasible: 0, hard: 0, blocked: 0 };
    for (const row of HARDWARE_MATRIX) {
      const level = strategy === 'full_rust' ? row.fullRustStatus : row.hybridStatus;
      out[level] += 1;
    }
    return out;
  }, [strategy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#F1F5F9]">
            Ma trận Khả thi & Rủi ro Phần cứng
          </h1>
          <p className="mt-1 text-[14px] text-[#94A3B8]">
            Đối chiếu trực tiếp phương án Rust toàn phần (Bootloader + Kernel + Slint) với phương án lai (Linux Kernel + Rust Userspace).
          </p>
        </div>

        {/* Strategy segmented toggle */}
        <div className="flex items-center gap-1 rounded-lg border border-[#1F2937] bg-[#121721] p-1">
          <button
            type="button"
            onClick={() => setStrategy('full_rust')}
            className={`rounded-md px-3.5 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
              strategy === 'full_rust'
                ? 'bg-[#E11D48] text-white'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            Rust toàn phần
          </button>
          <button
            type="button"
            onClick={() => setStrategy('hybrid_linux')}
            className={`rounded-md px-3.5 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
              strategy === 'hybrid_linux'
                ? 'bg-[#E11D48] text-white'
                : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            Linux + Rust Userspace
          </button>
        </div>
      </div>

      {/* 3 Real-World Deployment Paths Comparison */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[16px] font-semibold text-[#F1F5F9]">
            So sánh 3 đường nạp thực tế (CMU150 OS 59.00.545 4A N)
          </h2>
          <span className="text-[12px] text-[#94A3B8]">
            Ưu tiên thử nghiệm trên USB hoặc đầu CMU phụ trước khi sửa hệ thống
          </span>
        </div>
        <div className="overflow-x-auto rounded-xl border border-[#1F2937] bg-[#121721]">
          <table className="w-full min-w-[780px] border-collapse text-left text-[13px]">
            <thead className="border-b border-[#1F2937] text-[12px] text-[#94A3B8]">
              <tr>
                <th className="px-4 py-3 font-medium">Phương án nạp</th>
                <th className="px-4 py-3 font-medium">Tình trạng</th>
                <th className="px-4 py-3 font-medium">Cổng truy cập</th>
                <th className="px-4 py-3 font-medium">Đường xuất hình</th>
                <th className="px-4 py-3 font-medium">Rủi ro brick</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2937]">
              {FLASH_PATHS.map((opt) => (
                <tr key={opt.id} className="hover:bg-[#171D2A] transition-colors align-top">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#F1F5F9]">{opt.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#94A3B8]">{opt.summary}</p>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className={`font-medium ${badgeStyle(opt.status)}`}>
                      {opt.statusLabel}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[#CBD5E1]">{opt.entryVector}</td>
                  <td className="px-4 py-3.5 text-[#CBD5E1]">{opt.displayPath}</td>
                  <td className="px-4 py-3.5 text-[#94A3B8] whitespace-nowrap">{opt.brickRisk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Counts summary */}
      <div className="grid grid-cols-3 gap-4 border-y border-[#1F2937] py-4 tabular-nums">
        <div>
          <p className="text-[12px] text-[#94A3B8]">Khả thi trực tiếp</p>
          <p className="mt-0.5 font-mono text-[22px] font-semibold text-[#4ADE80]">{counts.feasible}</p>
        </div>
        <div>
          <p className="text-[12px] text-[#94A3B8]">Thách thức cao</p>
          <p className="mt-0.5 font-mono text-[22px] font-semibold text-[#FBBF24]">{counts.hard}</p>
        </div>
        <div>
          <p className="text-[12px] text-[#94A3B8]">Bị chặn / Rào cản lớn</p>
          <p className="mt-0.5 font-mono text-[22px] font-semibold text-[#F87171]">{counts.blocked}</p>
        </div>
      </div>

      {/* Filter & search bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#1F2937] bg-[#121721] p-1">
          {(
            [
              { id: 'all', label: 'Tất cả (10)' },
              { id: 'feasible', label: 'Khả thi' },
              { id: 'hard', label: 'Thách thức cao' },
              { id: 'blocked', label: 'Bị chặn' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium whitespace-nowrap cursor-pointer ${
                filter === f.id
                  ? 'bg-[#1E293B] text-white'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm chip, bus, rào cản..."
            className="w-full rounded-lg border border-[#1F2937] bg-[#121721] py-2 pr-3 pl-9 text-[13px] text-[#F1F5F9] placeholder-[#64748B] focus:border-[#E11D48] focus:outline-none"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto rounded-xl border border-[#1F2937] bg-[#121721]">
        <table className="w-full min-w-[820px] border-collapse text-left text-[13px]">
          <thead className="border-b border-[#1F2937] text-[12px] text-[#94A3B8]">
            <tr>
              <th className="px-4 py-3 font-medium">Khối phần cứng</th>
              <th className="px-4 py-3 font-medium">Mức độ</th>
              <th className="px-4 py-3 font-medium">Đánh giá ({strategy === 'full_rust' ? 'Rust toàn phần' : 'Linux + Rust'})</th>
              <th className="px-4 py-3 font-medium">Rào cản trên FW 59.00.545</th>
              <th className="px-4 py-3 font-medium">Hướng xử lý đề xuất</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F2937]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-[#94A3B8]">
                  Không tìm thấy khối phần cứng phù hợp với bộ lọc hiện tại.
                </td>
              </tr>
            ) : (
              filtered.map((row) => {
                const level = strategy === 'full_rust' ? row.fullRustStatus : row.hybridStatus;
                const label = strategy === 'full_rust' ? row.fullRustLabel : row.hybridLabel;
                const note = strategy === 'full_rust' ? row.fullRustNote : row.hybridNote;
                return (
                  <tr key={row.id} className="hover:bg-[#171D2A] transition-colors align-top">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#F1F5F9]">{row.name}</p>
                      <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                        {row.chipset} · {row.interfaceBus}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className={`font-medium ${badgeStyle(level)}`}>{label}</span>
                    </td>
                    <td className="px-4 py-3.5 text-[#CBD5E1]">{note}</td>
                    <td className="px-4 py-3.5 text-[#94A3B8]">{row.fw59Blocker}</td>
                    <td className="px-4 py-3.5 text-[#E2E8F0]">{row.mitigation}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
