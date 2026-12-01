import React from 'react';
import { MoonStar, ExternalLink } from 'lucide-react';
import { SPREADSHEET_ID } from '../constants/assessment';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-[#D2E2F0] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
          {/* System Identity */}
          <div className="md:col-span-5 space-y-2.5">
            <div className="flex items-center gap-2.5 text-[#1D3557]">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E3F1FC] text-[#2E86C1]">
                <MoonStar className="h-4 w-4" />
              </div>
              <span className="font-display text-base font-bold">
                แบบประเมินปัญหาการนอนหลับ (ISI)
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#4A6582]">
              ระบบประเมินคุณภาพการนอนหลับสำหรับนักศึกษา คำนวณคะแนนและแปลผลอัตโนมัติ
              พร้อมจัดเก็บข้อมูลสมาชิกและประวัติการประเมินบน Google Sheets
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#69839E]">
              <span>อ้างอิง: โรงพยาบาลกรุงเทพจันทบุรี (Insomnia Severity Index)</span>
              <span aria-hidden="true">·</span>
              <a
                href={`https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#2E86C1] hover:underline"
              >
                เปิด Google Sheets ฐานข้อมูล
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Developers Credit (Mandatory Requirement) */}
          <div className="md:col-span-7 md:pl-8">
            <div className="rounded-xl border border-[#D2E2F0] bg-[#F4F9FE] p-5">
              <p className="text-xs font-semibold tracking-wide text-[#4A6582]">
                พัฒนาโดย (คณะผู้จัดทำระบบ)
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-[#D2E2F0] bg-white px-4 py-3">
                  <div className="text-xs text-[#69839E]">นักศึกษาคนที่ 1</div>
                  <div className="mt-0.5 text-sm font-semibold text-[#1D3557]">
                    1. นะดีเราะฮ์ มูดอ
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#2E86C1] tabular-nums">
                    รหัสนักศึกษา 68208103019
                  </div>
                </div>
                <div className="rounded-lg border border-[#D2E2F0] bg-white px-4 py-3">
                  <div className="text-xs text-[#69839E]">นักศึกษาคนที่ 2</div>
                  <div className="mt-0.5 text-sm font-semibold text-[#1D3557]">
                    2. นุสรา รัศมีศาสน์
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#2E86C1] tabular-nums">
                    รหัสนักศึกษา 68208103022
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
