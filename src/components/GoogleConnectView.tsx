import React from 'react';
import { BarChart3, ClipboardCheck, Database, MoonStar } from 'lucide-react';
import { SPREADSHEET_ID } from '../constants/assessment';

interface GoogleConnectViewProps {
  isConnecting: boolean;
  errorMessage: string | null;
  onConnect: () => void;
}

export const GoogleConnectView: React.FC<GoogleConnectViewProps> = ({
  isConnecting,
  errorMessage,
  onConnect,
}) => {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-16">
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Left Hero Column */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-[#D2E2F0] bg-white p-6 sm:p-10">
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-xs font-medium text-[#2E86C1]">
              <MoonStar className="h-4 w-4" />
              <span>Insomnia Severity Index (ISI) · แบบประเมิน 7 ข้อ</span>
            </div>

            <div className="space-y-3">
              <h1
                className="font-display text-3xl font-bold tracking-tight text-[#1D3557] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                แบบประเมินปัญหาการนอนหลับสำหรับนักศึกษา
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-[#4A6582]">
                ประเมินอาการนอนไม่หลับด้วยแบบสอบถามมาตรฐาน 7 ข้อ คำนวณคะแนนรวมและแปลผลระดับความรุนแรงอัตโนมัติ
                พร้อมรับคำแนะนำการดูแลตนเองและติดตามประวัติการประเมินผ่าน Google Sheets
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
              <div className="rounded-xl border border-[#D2E2F0] bg-[#F4F9FE] p-4">
                <ClipboardCheck className="h-5 w-5 text-[#2E86C1]" />
                <div className="mt-2.5 text-sm font-semibold text-[#1D3557]">แบบประเมิน 7 ข้อ</div>
                <p className="mt-1 text-xs leading-relaxed text-[#4A6582]">
                  ให้คะแนน 0–4 ต่อข้อ รวมคะแนนเต็ม 28 คะแนน พร้อมแปลผลทันที
                </p>
              </div>
              <div className="rounded-xl border border-[#D2E2F0] bg-[#F4F9FE] p-4">
                <Database className="h-5 w-5 text-[#2E86C1]" />
                <div className="mt-2.5 text-sm font-semibold text-[#1D3557]">เชื่อม Google Sheets</div>
                <p className="mt-1 text-xs leading-relaxed text-[#4A6582]">
                  บันทึกข้อมูลสมาชิกและประวัติการประเมินลงสเปรดชีตจริงโดยอัตโนมัติ
                </p>
              </div>
              <div className="rounded-xl border border-[#D2E2F0] bg-[#F4F9FE] p-4">
                <BarChart3 className="h-5 w-5 text-[#2E86C1]" />
                <div className="mt-2.5 text-sm font-semibold text-[#1D3557]">แดชบอร์ดสถิติ</div>
                <p className="mt-1 text-xs leading-relaxed text-[#4A6582]">
                  ดูสถิติภาพรวม แนวโน้มคะแนนรายบุคคล และสัดส่วนระดับปัญหาการนอน
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-[#E4EEF7] pt-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5E7B99]">
              <span>เกณฑ์การแปลผล:</span>
              <span>0–7 ปกติ 😴</span>
              <span aria-hidden="true">·</span>
              <span>8–14 เล็กน้อย 🥱</span>
              <span aria-hidden="true">·</span>
              <span>15–21 ปานกลาง 😵‍💫</span>
              <span aria-hidden="true">·</span>
              <span>22–28 รุนแรง 🚨</span>
            </div>
          </div>
        </div>

        {/* Right Sign-In Column */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#D2E2F0] bg-white p-6 sm:p-10">
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#1D3557]">
                เชื่อมต่อ Google Sheets เพื่อเริ่มใช้งาน
              </h2>
              <p className="text-sm leading-relaxed text-[#4A6582]">
                กรุณาลงชื่อเข้าใช้ด้วยบัญชี Google ที่มีสิทธิ์เข้าถึงสเปรดชีตฐานข้อมูล
                เพื่ออ่านข้อมูลสมาชิก บันทึกผลการประเมิน และแสดงผลแดชบอร์ดสถิติ
              </p>
            </div>

            <div className="rounded-xl border border-[#D2E2F0] bg-[#F4F9FE] p-4 text-xs text-[#4A6582] space-y-1.5">
              <div className="font-semibold text-[#1D3557]">ฐานข้อมูลปลายทาง (Google Sheets)</div>
              <div className="font-mono text-[11px] break-all text-[#5E7B99]">
                ID: {SPREADSHEET_ID}
              </div>
              <div className="text-[#5E7B99]">
                ตารางข้อมูล: <span className="font-mono text-[#315C85]">member</span> และ{' '}
                <span className="font-mono text-[#315C85]">ASSESSMENT_LOG</span>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                {errorMessage}
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={onConnect}
                disabled={isConnecting}
                className="gsi-material-button w-full"
              >
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg
                      version="1.1"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      style={{ display: 'block' }}
                    >
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                      <path fill="none" d="M0 0h48v48H0z" />
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">
                    {isConnecting ? 'กำลังเชื่อมต่อ Google...' : 'Sign in with Google'}
                  </span>
                </div>
              </button>
            </div>
          </div>

          <p className="mt-6 text-xs leading-relaxed text-[#5E7B99]">
            ระบบใช้โทเคนการเข้าถึงชั่วคราวในหน่วยความจำเท่านั้น ไม่บันทึกรหัสผ่านบัญชี Google ของผู้ใช้งาน
          </p>
        </div>
      </div>
    </main>
  );
};
