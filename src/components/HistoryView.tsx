import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Eye, History, RefreshCw, X } from 'lucide-react';
import { interpretSleepScore } from '../constants/assessment';
import { AssessmentLog, Member, SeverityKey } from '../types/sleep';
import { ResultView } from './ResultView';

interface HistoryViewProps {
  currentMember: Member;
  logs: AssessmentLog[];
  isLoading: boolean;
  onRefresh: () => void;
  onStartAssessment: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  currentMember,
  logs,
  isLoading,
  onRefresh,
  onStartAssessment,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<'all' | SeverityKey>('all');
  const [selectedLog, setSelectedLog] = useState<AssessmentLog | null>(null);

  const personalLogs = useMemo(() => {
    return logs
      .filter((item) => item.st_id.toLowerCase() === currentMember.st_id.toLowerCase())
      .sort((a, b) => b.date_time.localeCompare(a.date_time));
  }, [logs, currentMember.st_id]);

  const filteredLogs = useMemo(() => {
    if (filterSeverity === 'all') return personalLogs;
    return personalLogs.filter(
      (item) => interpretSleepScore(item.total_score).key === filterSeverity
    );
  }, [personalLogs, filterSeverity]);

  const stats = useMemo(() => {
    if (personalLogs.length === 0) {
      return { count: 0, average: 0, latest: null as AssessmentLog | null, best: 0 };
    }
    const sum = personalLogs.reduce((acc, item) => acc + item.total_score, 0);
    const min = Math.min(...personalLogs.map((item) => item.total_score));
    return {
      count: personalLogs.length,
      average: Number((sum / personalLogs.length).toFixed(1)),
      latest: personalLogs[0],
      best: min,
    };
  }, [personalLogs]);

  const chartData = useMemo(() => {
    return [...personalLogs].reverse().slice(-10);
  }, [personalLogs]);

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#D2E2F0] bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-[#2E86C1]">
            <History className="h-4 w-4" />
            <span>ประวัติการประเมินรายบุคคล (ASSESSMENT_LOG)</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1D3557]">
            ประวัติการประเมินของ {currentMember.prefix}
            {currentMember.name} {currentMember.lname}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E7B99]">
            <span className="font-mono tabular-nums">รหัสนักศึกษา {currentMember.st_id}</span>
            <span aria-hidden="true">·</span>
            <span>{currentMember.course}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#C7DAEC] bg-white px-4 py-2 text-sm font-medium text-[#315C85] transition-colors hover:bg-[#F2F7FC] disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>อัปเดตข้อมูล</span>
          </button>
          <button
            type="button"
            onClick={onStartAssessment}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#315C85] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#25486A] whitespace-nowrap"
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>ทำแบบประเมินใหม่</span>
          </button>
        </div>
      </div>

      {/* Personal Summary KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#D2E2F0] bg-white p-5">
          <div className="text-xs text-[#5E7B99]">จำนวนครั้งที่ประเมิน</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-[#1D3557] tabular-nums">
            {stats.count} <span className="text-sm font-normal text-[#5E7B99]">ครั้ง</span>
          </div>
        </div>
        <div className="rounded-xl border border-[#D2E2F0] bg-white p-5">
          <div className="text-xs text-[#5E7B99]">คะแนนเฉลี่ยส่วนตัว</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-[#2E86C1] tabular-nums">
            {stats.average} <span className="text-sm font-normal text-[#5E7B99]">/ 28</span>
          </div>
        </div>
        <div className="rounded-xl border border-[#D2E2F0] bg-white p-5">
          <div className="text-xs text-[#5E7B99]">คะแนนล่าสุด</div>
          <div className="mt-1.5 flex items-center gap-2 font-mono text-2xl font-bold text-[#1D3557] tabular-nums">
            {stats.latest ? (
              <>
                <span>{interpretSleepScore(stats.latest.total_score).emoji}</span>
                <span>{stats.latest.total_score}</span>
              </>
            ) : (
              <span className="text-[#8CA4BC]">—</span>
            )}
          </div>
        </div>
        <div className="rounded-xl border border-[#D2E2F0] bg-white p-5">
          <div className="text-xs text-[#5E7B99]">คะแนนต่ำสุด (ดีที่สุด)</div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {stats.count > 0 ? stats.best : '—'}
          </div>
        </div>
      </div>

      {isLoading && personalLogs.length === 0 ? (
        <div className="rounded-2xl border border-[#D2E2F0] bg-white p-8 space-y-4">
          <div className="h-5 w-48 animate-pulse rounded bg-[#DCE8F4]" />
          <div className="h-36 w-full animate-pulse rounded-xl bg-[#EDF5FD]" />
        </div>
      ) : personalLogs.length === 0 ? (
        <div className="rounded-2xl border border-[#D2E2F0] bg-white p-10 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E3F1FC] text-2xl">
            🌙
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#1D3557]">
              ยังไม่มีประวัติการทำแบบประเมิน
            </h2>
            <p className="mx-auto max-w-md text-sm text-[#4A6582]">
              เมื่อคุณทำแบบประเมินปัญหาการนอนหลับ ระบบจะบันทึกคะแนนและแนวโน้มการเปลี่ยนแปลงไว้ที่นี่โดยอัตโนมัติ
            </p>
          </div>
          <button
            type="button"
            onClick={onStartAssessment}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#315C85] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#25486A]"
          >
            <span>เริ่มทำแบบประเมินครั้งแรก</span>
          </button>
        </div>
      ) : (
        <>
          {/* Trend Chart */}
          <div className="rounded-2xl border border-[#D2E2F0] bg-white p-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1D3557]">
                  กราฟแนวโน้มคะแนนปัญหาการนอนหลับ
                </h2>
                <p className="text-xs text-[#5E7B99]">
                  แสดงผลการประเมินย้อนหลังสูงสุด 10 ครั้งล่าสุด (คะแนนยิ่งน้อยยิ่งนอนหลับได้ดี)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#5E7B99]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" /> 0–7 ปกติ
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-sky-500" /> 8–14 เล็กน้อย
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" /> 15–21 ปานกลาง
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-rose-600" /> 22–28 รุนแรง
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <div className="min-w-[480px]">
                <svg viewBox="0 0 720 220" className="w-full h-52 overflow-visible">
                  {[0, 7, 14, 21, 28].map((tick) => {
                    const y = 180 - (tick / 28) * 150;
                    return (
                      <g key={tick}>
                        <line
                          x1="44"
                          y1={y}
                          x2="696"
                          y2={y}
                          stroke="#D2E2F0"
                          strokeDasharray={tick === 0 ? undefined : '4 4'}
                        />
                        <text
                          x="34"
                          y={y + 4}
                          textAnchor="end"
                          className="fill-[#69839E] text-[11px] font-mono"
                        >
                          {tick}
                        </text>
                      </g>
                    );
                  })}

                  {chartData.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="#2E86C1"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      points={chartData
                        .map((item, idx) => {
                          const x =
                            chartData.length === 1
                              ? 370
                              : 64 + (idx / (chartData.length - 1)) * 612;
                          const y = 180 - (item.total_score / 28) * 150;
                          return `${x},${y}`;
                        })
                        .join(' ')}
                    />
                  )}

                  {chartData.map((item, idx) => {
                    const x =
                      chartData.length === 1
                        ? 370
                        : 64 + (idx / (chartData.length - 1)) * 612;
                    const y = 180 - (item.total_score / 28) * 150;
                    const info = interpretSleepScore(item.total_score);
                    const dateLabel = item.date_time.split(' ')[0] || item.date_time;
                    return (
                      <g
                        key={item.log_id}
                        className="cursor-pointer"
                        onClick={() => setSelectedLog(item)}
                      >
                        <circle
                          cx={x}
                          cy={y}
                          r="7"
                          fill="#FFFFFF"
                          stroke={info.barColorHex}
                          strokeWidth="3"
                        />
                        <text
                          x={x}
                          y={y - 14}
                          textAnchor="middle"
                          className="fill-[#1D3557] text-[11px] font-mono font-semibold"
                        >
                          {item.total_score}
                        </text>
                        <text
                          x={x}
                          y="204"
                          textAnchor="middle"
                          className="fill-[#5E7B99] text-[10px] font-mono"
                        >
                          {dateLabel.slice(5)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          </div>

          {/* Filter + History Table */}
          <div className="rounded-2xl border border-[#D2E2F0] bg-white overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-[#D2E2F0] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-display text-lg font-bold text-[#1D3557]">
                รายการผลประเมินทั้งหมด ({filteredLogs.length})
              </h2>

              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EBF3FB] p-1">
                {[
                  { id: 'all', label: 'ทั้งหมด' },
                  { id: 'normal', label: 'ปกติ' },
                  { id: 'mild', label: 'เล็กน้อย' },
                  { id: 'moderate', label: 'ปานกลาง' },
                  { id: 'severe', label: 'รุนแรง' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterSeverity(tab.id as 'all' | SeverityKey)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      filterSeverity === tab.id
                        ? 'bg-white text-[#1D3557] shadow-xs font-semibold'
                        : 'text-[#4A6582] hover:text-[#1D3557]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredLogs.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-[#5E7B99]">
                ไม่พบประวัติการประเมินในระดับความรุนแรงที่เลือก
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#D2E2F0] bg-[#F4F9FE] text-xs font-semibold text-[#4A6582]">
                    <tr>
                      <th className="px-6 py-3.5 whitespace-nowrap">วันที่และเวลา</th>
                      <th className="px-4 py-3.5 whitespace-nowrap">รหัสประเมิน</th>
                      <th className="px-4 py-3.5 text-right whitespace-nowrap">คะแนนรวม</th>
                      <th className="px-4 py-3.5 whitespace-nowrap">ผลการแปลระดับ</th>
                      <th className="px-6 py-3.5 text-right whitespace-nowrap">รายละเอียด</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4EEF7]">
                    {filteredLogs.map((item) => {
                      const info = interpretSleepScore(item.total_score);
                      return (
                        <tr key={item.log_id} className="hover:bg-[#F4F9FE] transition-colors">
                          <td className="px-6 py-3.5 font-mono text-xs text-[#315C85] tabular-nums whitespace-nowrap">
                            {item.date_time}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-[#5E7B99] whitespace-nowrap">
                            {item.log_id}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono font-bold text-[#1D3557] tabular-nums whitespace-nowrap">
                            {item.total_score} / 28
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${info.badgeBgClass} ${info.badgeTextClass}`}
                            >
                              <span>{info.emoji}</span>
                              <span>{info.shortLabel}</span>
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setSelectedLog(item)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C7DAEC] bg-white px-3 py-1.5 text-xs font-medium text-[#315C85] transition-colors hover:border-[#2E86C1] hover:text-[#2E86C1]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>ดูผลและคำแนะนำ</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Detail Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D3557]/45 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#D2E2F0] bg-[#F2F7FC] p-4 sm:p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#1D3557]">
                รายละเอียดผลการประเมิน ({selectedLog.log_id})
              </h3>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#C7DAEC] bg-white text-[#4A6582] hover:bg-[#EDF5FD]"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ResultView log={selectedLog} member={currentMember} isModal />
          </div>
        </div>
      )}
    </section>
  );
};
