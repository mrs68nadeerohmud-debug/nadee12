import React, { useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  ClipboardCheck,
  GraduationCap,
  RefreshCw,
  Users,
} from 'lucide-react';
import { interpretSleepScore } from '../constants/assessment';
import { AssessmentLog, Member, SeverityKey } from '../types/sleep';

interface DashboardViewProps {
  members: Member[];
  logs: AssessmentLog[];
  currentMember: Member | null;
  isLoading: boolean;
  onRefresh: () => void;
  onStartAssessment: () => void;
  onGoToAuth: () => void;
  onGoToHistory: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  members,
  logs,
  currentMember,
  isLoading,
  onRefresh,
  onStartAssessment,
  onGoToAuth,
  onGoToHistory,
}) => {
  const memberById = useMemo(() => {
    const map = new Map<string, Member>();
    members.forEach((m) => map.set(m.st_id.toLowerCase(), m));
    return map;
  }, [members]);

  const metrics = useMemo(() => {
    const totalAssessments = logs.length;
    const totalMembers = members.length;
    const avgScore =
      totalAssessments > 0
        ? Number(
            (logs.reduce((acc, item) => acc + item.total_score, 0) / totalAssessments).toFixed(1)
          )
        : 0;

    const counts: Record<SeverityKey, number> = {
      normal: 0,
      mild: 0,
      moderate: 0,
      severe: 0,
    };

    logs.forEach((item) => {
      const key = interpretSleepScore(item.total_score).key;
      counts[key] += 1;
    });

    const atRiskCount = counts.moderate + counts.severe;
    const atRiskPercent =
      totalAssessments > 0 ? Math.round((atRiskCount / totalAssessments) * 100) : 0;

    return {
      totalAssessments,
      totalMembers,
      avgScore,
      counts,
      atRiskCount,
      atRiskPercent,
    };
  }, [logs, members]);

  const severityRows = useMemo(() => {
    const total = Math.max(1, metrics.totalAssessments);
    return [
      {
        key: 'normal' as SeverityKey,
        label: 'ปกติ (0–7 คะแนน)',
        emoji: '😴',
        count: metrics.counts.normal,
        percent: metrics.totalAssessments > 0 ? Math.round((metrics.counts.normal / total) * 100) : 0,
        barClass: 'bg-emerald-600',
      },
      {
        key: 'mild' as SeverityKey,
        label: 'เล็กน้อย (8–14 คะแนน)',
        emoji: '🥱',
        count: metrics.counts.mild,
        percent: metrics.totalAssessments > 0 ? Math.round((metrics.counts.mild / total) * 100) : 0,
        barClass: 'bg-sky-600',
      },
      {
        key: 'moderate' as SeverityKey,
        label: 'ปานกลาง (15–21 คะแนน)',
        emoji: '😵‍💫',
        count: metrics.counts.moderate,
        percent:
          metrics.totalAssessments > 0 ? Math.round((metrics.counts.moderate / total) * 100) : 0,
        barClass: 'bg-amber-600',
      },
      {
        key: 'severe' as SeverityKey,
        label: 'รุนแรง (22–28 คะแนน)',
        emoji: '🚨',
        count: metrics.counts.severe,
        percent: metrics.totalAssessments > 0 ? Math.round((metrics.counts.severe / total) * 100) : 0,
        barClass: 'bg-rose-600',
      },
    ];
  }, [metrics]);

  const courseBreakdown = useMemo(() => {
    const map = new Map<string, { course: string; count: number; totalScore: number }>();
    logs.forEach((item) => {
      const m = memberById.get(item.st_id.toLowerCase());
      const courseName = m?.course || 'ไม่ระบุสาขาวิชา';
      const current = map.get(courseName) || { course: courseName, count: 0, totalScore: 0 };
      current.count += 1;
      current.totalScore += item.total_score;
      map.set(courseName, current);
    });
    return Array.from(map.values())
      .map((entry) => ({
        ...entry,
        avg: Number((entry.totalScore / entry.count).toFixed(1)),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [logs, memberById]);

  const recentLogs = useMemo(() => logs.slice(0, 8), [logs]);

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      {/* Top Hero / Action Banner */}
      <div className="rounded-2xl border border-[#D5C7F2] bg-gradient-to-br from-[#F7F3FF] via-[#FAF7FF] to-[#EFE8FF] p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#6E49B8]">
              แดชบอร์ดสถิติการเข้าประเมินปัญหาการนอนหลับ (ISI)
            </div>
            <h1
              className="font-display text-2xl font-bold tracking-tight text-[#2E1F54] sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              {currentMember
                ? `สวัสดี ${currentMember.prefix}${currentMember.name} ${currentMember.lname}`
                : 'ระบบประเมินปัญหาการนอนหลับสำหรับนักศึกษา'}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#5A4982]">
              {currentMember
                ? `รหัสนักศึกษา ${currentMember.st_id} · ${currentMember.course} — คุณสามารถทำแบบประเมิน 7 ข้อหรือดูประวัติการเปลี่ยนแปลงรายบุคคลได้ทันที`
                : 'ติดตามภาพรวมสถิติการนอนหลับของนักศึกษาจากฐานข้อมูล Google Sheets พร้อมระบบสมัครสมาชิกและแปลผลคะแนนอัตโนมัติ'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#CFC0F0] bg-white/90 px-4 py-2 text-sm font-medium text-[#4A3280] transition-colors hover:bg-[#F3EEFF] disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span>รีเฟรชข้อมูล</span>
            </button>

            {currentMember ? (
              <>
                <button
                  type="button"
                  onClick={onGoToHistory}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#CFC0F0] bg-white/90 px-4 py-2 text-sm font-medium text-[#4A3280] transition-colors hover:bg-[#F3EEFF] whitespace-nowrap"
                >
                  <span>ประวัติของฉัน</span>
                </button>
                <button
                  type="button"
                  onClick={onStartAssessment}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#6342A6] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#50338C] whitespace-nowrap"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  <span>ทำแบบประเมินเลย</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onGoToAuth}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#6342A6] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#50338C] whitespace-nowrap"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>เข้าสู่ระบบ / สมัครสมาชิกเพื่อประเมิน</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#D2E2F0] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#5E7B99]">
            <span>สมาชิกที่ลงทะเบียน</span>
            <Users className="h-4 w-4 text-[#2E86C1]" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#1D3557] tabular-nums">
            {isLoading && members.length === 0 ? '—' : metrics.totalMembers}
          </div>
          <div className="mt-1 text-xs text-[#5E7B99]">จากตาราง member</div>
        </div>

        <div className="rounded-xl border border-[#D2E2F0] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#5E7B99]">
            <span>จำนวนการประเมินทั้งหมด</span>
            <ClipboardCheck className="h-4 w-4 text-[#2E86C1]" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#1D3557] tabular-nums">
            {isLoading && logs.length === 0 ? '—' : metrics.totalAssessments}
          </div>
          <div className="mt-1 text-xs text-[#5E7B99]">จากตาราง ASSESSMENT_LOG</div>
        </div>

        <div className="rounded-xl border border-[#D2E2F0] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#5E7B99]">
            <span>คะแนนเฉลี่ยรวม (เต็ม 28)</span>
            <Activity className="h-4 w-4 text-[#2E86C1]" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#2E86C1] tabular-nums">
            {metrics.totalAssessments > 0 ? metrics.avgScore : '—'}
          </div>
          <div className="mt-1 text-xs text-[#5E7B99]">
            {metrics.totalAssessments > 0
              ? interpretSleepScore(Math.round(metrics.avgScore)).shortLabel
              : 'ยังไม่มีข้อมูลประเมิน'}
          </div>
        </div>

        <div className="rounded-xl border border-[#D2E2F0] bg-white p-5">
          <div className="flex items-center justify-between text-xs text-[#5E7B99]">
            <span>ระดับปานกลาง–รุนแรง</span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#1D3557] tabular-nums">
            {metrics.atRiskCount}{' '}
            <span className="text-sm font-normal text-[#5E7B99]">({metrics.atRiskPercent}%)</span>
          </div>
          <div className="mt-1 text-xs text-[#5E7B99]">ควรได้รับคำแนะนำ/พบแพทย์</div>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Severity Distribution */}
        <div className="lg:col-span-7 rounded-2xl border border-[#D2E2F0] bg-white p-6">
          <div className="mb-5">
            <h2 className="font-display text-lg font-bold text-[#1D3557]">
              สัดส่วนผลการประเมินแยกตามระดับความรุนแรง
            </h2>
            <p className="text-xs text-[#5E7B99]">
              จำแนกตามเกณฑ์คะแนนมาตรฐาน ISI 4 ระดับ
            </p>
          </div>

          {metrics.totalAssessments === 0 ? (
            <div className="rounded-xl border border-dashed border-[#C7DAEC] bg-[#F4F9FE] p-8 text-center text-sm text-[#5E7B99]">
              ยังไม่มีข้อมูลการทำแบบประเมินในระบบ เมื่อมีนักศึกษาทำแบบประเมิน สถิติจะแสดงที่นี่ทันที
            </div>
          ) : (
            <div className="space-y-4">
              {severityRows.map((row) => (
                <div key={row.key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-2 font-medium text-[#1D3557]">
                      <span>{row.emoji}</span>
                      <span>{row.label}</span>
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#315C85] tabular-nums">
                      {row.count} ครั้ง ({row.percent}%)
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-[#E4EEF7]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${row.barClass}`}
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Course Breakdown */}
        <div className="lg:col-span-5 rounded-2xl border border-[#D2E2F0] bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1D3557]">
                สถิติแยกตามหลักสูตร / สาขาวิชา
              </h2>
              <p className="text-xs text-[#5E7B99]">จำนวนครั้งและคะแนนเฉลี่ยแต่ละสาขา</p>
            </div>
            <GraduationCap className="h-5 w-5 text-[#2E86C1]" />
          </div>

          {courseBreakdown.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#C7DAEC] bg-[#F4F9FE] p-8 text-center text-sm text-[#5E7B99]">
              ยังไม่มีข้อมูลสถิติแยกตามหลักสูตร
            </div>
          ) : (
            <div className="divide-y divide-[#E4EEF7]">
              {courseBreakdown.map((item) => (
                <div
                  key={item.course}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-[#1D3557]">{item.course}</div>
                    <div className="text-xs text-[#5E7B99] font-mono tabular-nums">
                      {item.count} ครั้ง
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-sm font-bold text-[#2E86C1] tabular-nums">
                      เฉลี่ย {item.avg}
                    </div>
                    <div className="text-[11px] text-[#5E7B99]">จาก 28 คะแนน</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Assessments Table */}
      <div className="rounded-2xl border border-[#D2E2F0] bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#D2E2F0] px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1D3557]">
              ประวัติการเข้าประเมินล่าสุดในระบบ
            </h2>
            <p className="text-xs text-[#5E7B99]">แสดงรายการล่าสุด 8 รายการจาก Google Sheets</p>
          </div>
        </div>

        {recentLogs.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-[#5E7B99]">
            ยังไม่มีข้อมูลการเข้าประเมิน
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#D2E2F0] bg-[#F4F9FE] text-xs font-semibold text-[#4A6582]">
                <tr>
                  <th className="px-6 py-3.5 whitespace-nowrap">วันที่และเวลา</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">รหัสนักศึกษา</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">สาขาวิชา</th>
                  <th className="px-4 py-3.5 text-right whitespace-nowrap">คะแนน</th>
                  <th className="px-6 py-3.5 whitespace-nowrap">ผลการแปลระดับ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4EEF7]">
                {recentLogs.map((item) => {
                  const member = memberById.get(item.st_id.toLowerCase());
                  const info = interpretSleepScore(item.total_score);
                  return (
                    <tr key={item.log_id} className="hover:bg-[#F4F9FE] transition-colors">
                      <td className="px-6 py-3.5 font-mono text-xs text-[#4A6582] tabular-nums whitespace-nowrap">
                        {item.date_time}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-medium text-[#1D3557] tabular-nums whitespace-nowrap">
                        {item.st_id}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#4A6582] max-w-[200px] truncate">
                        {member?.course || '—'}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-bold text-[#1D3557] tabular-nums whitespace-nowrap">
                        {item.total_score} / 28
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${info.badgeBgClass} ${info.badgeTextClass}`}
                        >
                          <span>{info.emoji}</span>
                          <span>{info.shortLabel}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
