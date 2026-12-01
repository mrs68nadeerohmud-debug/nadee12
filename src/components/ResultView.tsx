import React from 'react';
import { ArrowRight, CheckCircle2, ClipboardCheck, History, LayoutDashboard } from 'lucide-react';
import { ASSESSMENT_QUESTIONS, interpretSleepScore } from '../constants/assessment';
import { AssessmentLog, Member } from '../types/sleep';

interface ResultViewProps {
  log: AssessmentLog;
  member?: Member | null;
  onRetake?: () => void;
  onViewHistory?: () => void;
  onViewDashboard?: () => void;
  isModal?: boolean;
}

export const ResultView: React.FC<ResultViewProps> = ({
  log,
  member,
  onRetake,
  onViewHistory,
  onViewDashboard,
  isModal = false,
}) => {
  const interpretation = interpretSleepScore(log.total_score);
  const scorePercent = Math.min(100, Math.max(0, (log.total_score / 28) * 100));

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scorePercent / 100) * circumference;

  const qScores = [
    { q: ASSESSMENT_QUESTIONS[0], score: log.q1 },
    { q: ASSESSMENT_QUESTIONS[1], score: log.q2 },
    { q: ASSESSMENT_QUESTIONS[2], score: log.q3 },
    { q: ASSESSMENT_QUESTIONS[3], score: log.q4 },
    { q: ASSESSMENT_QUESTIONS[4], score: log.q5 },
    { q: ASSESSMENT_QUESTIONS[5], score: log.q6 },
    { q: ASSESSMENT_QUESTIONS[6], score: log.q7 },
  ];

  return (
    <section className={isModal ? 'space-y-6' : 'mx-auto max-w-4xl space-y-6'}>
      {/* Hero Visual Result Card */}
      <div className={`rounded-2xl border bg-white p-6 sm:p-8 ${interpretation.borderClass}`}>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            {/* Radial Score Gauge + Emoji Visual */}
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center self-center sm:self-auto">
              <svg className="h-36 w-36 -rotate-90 transform" viewBox="0 0 140 140">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  stroke="#DCE8F4"
                  strokeWidth="12"
                  fill="none"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  stroke={interpretation.ringColorHex}
                  strokeWidth="12"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl leading-none" role="img" aria-label={interpretation.shortLabel}>
                  {interpretation.emoji}
                </span>
                <div className="mt-1 font-mono text-2xl font-bold text-[#1D3557] tabular-nums">
                  {log.total_score}
                  <span className="text-xs font-normal text-[#5E7B99]">/28</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-[#5E7B99]">
                <span className="font-mono">{log.log_id}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{log.date_time}</span>
                <span aria-hidden="true">·</span>
                <span>ช่วงคะแนน {interpretation.scoreRange}</span>
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-2">
                <span className="text-xl" aria-hidden="true">
                  {interpretation.secondaryEmojis.join(' ')}
                </span>
                <span
                  className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${interpretation.badgeBgClass} ${interpretation.badgeTextClass}`}
                >
                  {interpretation.shortLabel}
                </span>
              </div>

              <h2 className="font-display text-xl font-bold text-[#1D3557] sm:text-2xl">
                {interpretation.resultText}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-[#4A6582]">
                {interpretation.summary}
              </p>

              {member && (
                <p className="text-xs text-[#5E7B99] pt-1">
                  ผู้ทำแบบประเมิน: {member.prefix}
                  {member.name} {member.lname} (รหัส {member.st_id}) · {member.course}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 4-tier visual severity scale bar */}
        <div className="mt-6 border-t border-[#E4EEF7] pt-5">
          <div className="flex items-center justify-between text-xs text-[#5E7B99] mb-2">
            <span>สเกลระดับความรุนแรง (0–28 คะแนน)</span>
            <span className="font-mono font-semibold text-[#1D3557] tabular-nums">
              คะแนนของคุณ: {log.total_score}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { label: 'ปกติ (0–7)', active: log.total_score <= 7, color: 'bg-emerald-500' },
              {
                label: 'เล็กน้อย (8–14)',
                active: log.total_score >= 8 && log.total_score <= 14,
                color: 'bg-sky-500',
              },
              {
                label: 'ปานกลาง (15–21)',
                active: log.total_score >= 15 && log.total_score <= 21,
                color: 'bg-amber-500',
              },
              { label: 'รุนแรง (22–28)', active: log.total_score >= 22, color: 'bg-rose-600' },
            ].map((tier) => (
              <div key={tier.label} className="space-y-1">
                <div
                  className={`h-2.5 rounded-full transition-all ${
                    tier.active ? tier.color : 'bg-[#E4EEF7]'
                  }`}
                />
                <div
                  className={`text-[11px] text-center truncate ${
                    tier.active ? 'font-semibold text-[#1D3557]' : 'text-[#69839E]'
                  }`}
                >
                  {tier.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recommendations + Question Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#D2E2F0] bg-white p-6">
          <h3 className="font-display text-lg font-bold text-[#1D3557]">
            คำแนะนำในการดูแลสุขภาพการนอนเบื้องต้น
          </h3>
          <p className="mt-1 text-xs text-[#5E7B99]">
            คำแนะนำเฉพาะบุคคลตามระดับผลประเมิน ({interpretation.shortLabel})
          </p>
          <ul className="mt-4 space-y-3">
            {interpretation.recommendations.map((rec, index) => (
              <li
                key={index}
                className={`flex items-start gap-3 rounded-xl border border-[#E4EEF7] p-3.5 text-sm leading-relaxed text-[#315C85] ${interpretation.surfaceBgClass}`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#315C85]" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#D2E2F0] bg-white p-6">
          <h3 className="font-display text-lg font-bold text-[#1D3557]">
            คะแนนรายข้อ (Q1–Q7)
          </h3>
          <p className="mt-1 text-xs text-[#5E7B99]">คะแนนเต็มข้อละ 4 คะแนน</p>

          <div className="mt-4 space-y-3">
            {qScores.map(({ q, score }) => (
              <div key={q.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#4A6582] truncate">
                    {q.number}. {q.title}
                  </span>
                  <span className="font-mono font-semibold text-[#1D3557] tabular-nums shrink-0">
                    {score} / 4
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#E4EEF7]">
                  <div
                    className="h-full rounded-full bg-[#3B82C4]"
                    style={{ width: `${(score / 4) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      {!isModal && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D2E2F0] bg-white p-5">
          <div className="flex flex-wrap items-center gap-3">
            {onRetake && (
              <button
                type="button"
                onClick={onRetake}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C7DAEC] bg-white px-4 py-2 text-sm font-medium text-[#315C85] transition-colors hover:bg-[#F2F7FC] whitespace-nowrap"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>ทำแบบประเมินอีกครั้ง</span>
              </button>
            )}
            {onViewHistory && (
              <button
                type="button"
                onClick={onViewHistory}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#C7DAEC] bg-white px-4 py-2 text-sm font-medium text-[#315C85] transition-colors hover:bg-[#F2F7FC] whitespace-nowrap"
              >
                <History className="h-4 w-4" />
                <span>ดูประวัติการประเมินของฉัน</span>
              </button>
            )}
          </div>

          {onViewDashboard && (
            <button
              type="button"
              onClick={onViewDashboard}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#315C85] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#25486A] whitespace-nowrap"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>ไปที่แดชบอร์ดสถิติ</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </section>
  );
};
