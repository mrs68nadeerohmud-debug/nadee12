import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, ClipboardList, RotateCcw } from 'lucide-react';
import {
  ASSESSMENT_QUESTIONS,
  RATING_OPTIONS,
  formatCurrentDateTime,
  generateLogId,
  interpretSleepScore,
} from '../constants/assessment';
import { AssessmentLog, Member } from '../types/sleep';
import { ConfirmModal } from './ConfirmModal';

interface AssessmentFormProps {
  currentMember: Member;
  onSaveAssessment: (log: AssessmentLog) => Promise<void>;
}

type AnswersMap = Partial<Record<'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6' | 'q7', number>>;

export const AssessmentForm: React.FC<AssessmentFormProps> = ({
  currentMember,
  onSaveAssessment,
}) => {
  const [answers, setAnswers] = useState<AnswersMap>({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [missingIds, setMissingIds] = useState<string[]>([]);
  const [pendingLog, setPendingLog] = useState<AssessmentLog | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const answeredCount = useMemo(
    () => ASSESSMENT_QUESTIONS.filter((q) => answers[q.id] !== undefined).length,
    [answers]
  );

  const currentSum = useMemo(
    () =>
      ASSESSMENT_QUESTIONS.reduce((acc, q) => {
        const val = answers[q.id];
        return acc + (typeof val === 'number' ? val : 0);
      }, 0),
    [answers]
  );

  const handleSelect = (qId: keyof AnswersMap, value: number) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
    if (missingIds.includes(qId)) {
      const nextMissing = missingIds.filter((id) => id !== qId);
      setMissingIds(nextMissing);
      if (nextMissing.length === 0) {
        setValidationError(null);
      }
    }
  };

  const handleReset = () => {
    setAnswers({});
    setMissingIds([]);
    setValidationError(null);
  };

  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const missing = ASSESSMENT_QUESTIONS.filter((q) => answers[q.id] === undefined);

    if (missing.length > 0) {
      setMissingIds(missing.map((m) => m.id));
      setValidationError(
        `กรุณาตอบคำถามให้ครบทั้ง 7 ข้อ (ยังขาดข้อที่ ${missing.map((m) => m.number).join(', ')})`
      );
      const firstMissingEl = document.getElementById(`question-${missing[0].id}`);
      firstMissingEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const q1 = answers.q1 ?? 0;
    const q2 = answers.q2 ?? 0;
    const q3 = answers.q3 ?? 0;
    const q4 = answers.q4 ?? 0;
    const q5 = answers.q5 ?? 0;
    const q6 = answers.q6 ?? 0;
    const q7 = answers.q7 ?? 0;
    const totalScore = q1 + q2 + q3 + q4 + q5 + q6 + q7;
    const interpretation = interpretSleepScore(totalScore);

    const log: AssessmentLog = {
      log_id: generateLogId(),
      st_id: currentMember.st_id,
      date_time: formatCurrentDateTime(),
      q1,
      q2,
      q3,
      q4,
      q5,
      q6,
      q7,
      total_score: totalScore,
      result_text: interpretation.resultText,
    };

    setPendingLog(log);
  };

  const handleConfirmSave = async () => {
    if (!pendingLog) return;
    setIsSaving(true);
    try {
      await onSaveAssessment(pendingLog);
      setPendingLog(null);
      setAnswers({});
    } catch (err: any) {
      setPendingLog(null);
      setValidationError(err?.message || 'ไม่สามารถบันทึกผลการประเมินได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSaving(false);
    }
  };

  const progressPercent = Math.round((answeredCount / ASSESSMENT_QUESTIONS.length) * 100);

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      {/* Header Summary Card */}
      <div className="rounded-2xl border border-[#D5C7F2] bg-gradient-to-br from-[#F7F3FF] via-[#FAF7FF] to-[#EFE8FF] p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#6E49B8]">
              <ClipboardList className="h-4 w-4" />
              <span>แบบประเมินปัญหาการนอนหลับ (ISI) · 7 ข้อคำถาม</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-[#2E1F54]">
              ทำแบบประเมินปัญหาการนอนหลับ
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B5B95]">
              <span>
                ผู้ประเมิน: {currentMember.prefix}
                {currentMember.name} {currentMember.lname}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">รหัส {currentMember.st_id}</span>
              <span aria-hidden="true">·</span>
              <span>{currentMember.course}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-[#D5C7F2] bg-white/80 px-4 py-3 shrink-0">
            <div>
              <div className="text-xs text-[#6B5B95]">ความคืบหน้า</div>
              <div className="font-mono text-lg font-bold text-[#2E1F54] tabular-nums">
                {answeredCount} / 7 ข้อ
              </div>
            </div>
            <div className="h-8 w-px bg-[#DDD0F7]" />
            <div>
              <div className="text-xs text-[#6B5B95]">คะแนนสะสม</div>
              <div className="font-mono text-lg font-bold text-[#6E49B8] tabular-nums">
                {currentSum} / 28
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5DCFA]">
            <div
              className="h-full rounded-full bg-[#7C5AC2] transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {validationError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">ข้อมูลแบบประเมินยังไม่ครบถ้วน</div>
            <p className="mt-0.5">{validationError}</p>
          </div>
        </div>
      )}

      {/* 7 Questions Form */}
      <form onSubmit={handlePreSubmit} noValidate className="space-y-4">
        {ASSESSMENT_QUESTIONS.map((question) => {
          const selectedValue = answers[question.id];
          const isMissing = missingIds.includes(question.id);

          return (
            <div
              key={question.id}
              id={`question-${question.id}`}
              className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
                isMissing
                  ? 'border-rose-300 bg-rose-50/40'
                  : selectedValue !== undefined
                  ? 'border-[#8ABCE6] bg-[#F5FAFF]'
                  : 'border-[#D2E2F0] bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#5E7B99]">
                    <span className="font-mono font-semibold text-[#2E86C1]">
                      ข้อที่ {question.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>เลือกคะแนน 0 ถึง 4</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#1D3557] sm:text-lg">
                    {question.number}. {question.title}
                  </h3>
                  <p className="text-xs text-[#4A6582] sm:text-sm">{question.helperText}</p>
                </div>

                {selectedValue !== undefined && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2E86C1] shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="font-mono tabular-nums">{selectedValue} คะแนน</span>
                  </div>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-5">
                {RATING_OPTIONS.map((option) => {
                  const isSelected = selectedValue === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelect(question.id, option.value)}
                      className={`min-h-[48px] flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-2 sm:gap-1 rounded-xl border px-3.5 py-2.5 text-left sm:text-center transition-all ${
                        isSelected
                          ? 'border-[#3B82C4] bg-[#DCEEFB] text-[#1D3557] ring-1 ring-[#3B82C4] shadow-xs'
                          : 'border-[#D4E4F2] bg-[#FAFDFE] text-[#315C85] hover:border-[#8ABCE6] hover:bg-[#EDF6FD]'
                      }`}
                    >
                      <span
                        className={`font-mono text-base font-bold tabular-nums ${
                          isSelected ? 'text-[#1D3557]' : 'text-[#25486A]'
                        }`}
                      >
                        {option.value}
                      </span>
                      <span
                        className={`text-xs leading-tight ${
                          isSelected ? 'text-[#1D3557] font-semibold' : 'text-[#4A6582]'
                        }`}
                      >
                        {option.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Submit Bar */}
        <div className="flex flex-col-reverse gap-3 rounded-2xl border border-[#D2E2F0] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#C7DAEC] bg-white px-4 py-2.5 text-sm font-medium text-[#315C85] transition-colors hover:bg-[#F2F7FC] whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            <span>ล้างคำตอบทั้งหมด</span>
          </button>

          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#315C85] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#25486A] whitespace-nowrap"
          >
            <span>คำนวณคะแนนและบันทึกผล</span>
          </button>
        </div>
      </form>

      <ConfirmModal
        isOpen={pendingLog !== null}
        title="ยืนยันการบันทึกผลการประเมิน"
        description="ระบบได้คำนวณคะแนนและแปลผลเบื้องต้นเรียบร้อยแล้ว ยืนยันเพื่อบันทึกข้อมูลลงใน Google Sheets (ASSESSMENT_LOG)"
        details={
          pendingLog
            ? [
                { label: 'รหัสนักศึกษา', value: pendingLog.st_id },
                { label: 'วันเวลาที่ประเมิน', value: pendingLog.date_time },
                { label: 'คะแนนรวม (เต็ม 28)', value: `${pendingLog.total_score} คะแนน` },
                { label: 'ผลการประเมิน', value: pendingLog.result_text },
              ]
            : []
        }
        confirmLabel="ยืนยันและดูผลประเมิน"
        isSubmitting={isSaving}
        onConfirm={handleConfirmSave}
        onCancel={() => setPendingLog(null)}
      />
    </section>
  );
};
