import React from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  details?: Array<{ label: string; value: string }>;
  confirmLabel?: string;
  cancelLabel?: string;
  isSubmitting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  description,
  details = [],
  confirmLabel = 'ยืนยันและบันทึก',
  cancelLabel = 'ยกเลิก',
  isSubmitting = false,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D3557]/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#D2E2F0] bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E4EEF7] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E3F1FC] text-[#2E86C1]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h3 id="confirm-modal-title" className="text-base font-semibold text-[#1D3557]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-[#69839E] transition-colors hover:bg-[#EDF5FD] hover:text-[#1D3557] focus-visible:outline-2 focus-visible:outline-[#315C85]"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <p className="text-sm leading-relaxed text-[#4A6582]">{description}</p>

          {details.length > 0 && (
            <div className="divide-y divide-[#E4EEF7] rounded-lg border border-[#D2E2F0] bg-[#F4F9FE]">
              {details.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm"
                >
                  <span className="text-[#5E7B99] shrink-0">{item.label}</span>
                  <span className="font-medium text-[#1D3557] text-right truncate font-mono">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E4EEF7] px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="min-h-[40px] rounded-lg border border-[#C7DAEC] bg-white px-4 py-2 text-sm font-medium text-[#315C85] transition-colors hover:bg-[#F2F7FC] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="min-h-[40px] rounded-lg bg-[#315C85] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#25486A] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isSubmitting ? 'กำลังบันทึก...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
