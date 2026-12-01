import React, { useState } from 'react';
import { AlertCircle, Eye, EyeOff, KeyRound, UserPlus } from 'lucide-react';
import {
  PREFIX_OPTIONS,
  validateDob8Digits,
  validateMemberInput,
} from '../constants/assessment';
import { Member } from '../types/sleep';
import { ConfirmModal } from './ConfirmModal';

interface AuthPanelProps {
  onLogin: (stId: string, dob: string) => Promise<void>;
  onRegister: (member: Member) => Promise<void>;
  initialMode?: 'login' | 'register';
}

export const AuthPanel: React.FC<AuthPanelProps> = ({
  onLogin,
  onRegister,
  initialMode = 'login',
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  // Login states
  const [loginStId, setLoginStId] = useState('');
  const [loginDob, setLoginDob] = useState('');
  const [showLoginDob, setShowLoginDob] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Register states
  const [regForm, setRegForm] = useState<Member>({
    st_id: '',
    prefix: 'นางสาว',
    name: '',
    lname: '',
    dob: '',
    email: '',
    course: '',
  });
  const [showRegDob, setShowRegDob] = useState(false);
  const [regFieldErrors, setRegFieldErrors] = useState<Record<string, string>>({});
  const [regGlobalError, setRegGlobalError] = useState<string | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const cleanId = loginStId.trim();
    const cleanDob = loginDob.trim();

    if (!cleanId && !cleanDob) {
      setLoginError('กรุณากรอกรหัสนักศึกษา และวันเดือนปีเกิด (รหัสผ่าน 8 หลัก)');
      return;
    }
    if (!cleanId) {
      setLoginError('กรุณากรอกรหัสนักศึกษา');
      return;
    }
    const dobErr = validateDob8Digits(cleanDob);
    if (dobErr) {
      setLoginError(dobErr);
      return;
    }

    setIsLoggingIn(true);
    try {
      await onLogin(cleanId, cleanDob);
    } catch (err: any) {
      setLoginError(err?.message || 'เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบข้อมูลอีกครั้ง');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegisterPreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegGlobalError(null);
    const errors = validateMemberInput(regForm);
    setRegFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setRegGlobalError('กรุณาตรวจสอบและกรอกข้อมูลให้ครบถ้วนถูกต้องตามรูปแบบที่กำหนด');
      return;
    }

    setIsConfirmOpen(true);
  };

  const handleConfirmRegister = async () => {
    setIsRegistering(true);
    setRegGlobalError(null);
    try {
      await onRegister(regForm);
      setIsConfirmOpen(false);
    } catch (err: any) {
      setIsConfirmOpen(false);
      setRegGlobalError(err?.message || 'ไม่สามารถบันทึกข้อมูลสมาชิกได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl">
      <div className="rounded-2xl border border-[#D2E2F0] bg-white overflow-hidden">
        {/* Segmented Mode Switch */}
        <div className="border-b border-[#D2E2F0] bg-[#F4F9FE] p-3 sm:px-6 sm:py-4">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#E1EEF9] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setLoginError(null);
              }}
              className={`min-h-[40px] rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-white text-[#1D3557] shadow-xs font-semibold'
                  : 'text-[#4A6582] hover:text-[#1D3557]'
              }`}
            >
              เข้าสู่ระบบนักศึกษา
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setRegGlobalError(null);
              }}
              className={`min-h-[40px] rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                mode === 'register'
                  ? 'bg-white text-[#1D3557] shadow-xs font-semibold'
                  : 'text-[#4A6582] hover:text-[#1D3557]'
              }`}
            >
              สมัครสมาชิกใหม่
            </button>
          </div>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} noValidate className="p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[#2E86C1]">
                <KeyRound className="h-5 w-5" />
                <h2 className="font-display text-xl font-bold text-[#1D3557]">
                  เข้าสู่ระบบด้วยรหัสนักศึกษา
                </h2>
              </div>
              <p className="text-sm text-[#4A6582]">
                ใช้รหัสนักศึกษาและวันเดือนปีเกิด 8 หลัก (ววดดปปปป) ที่ลงทะเบียนไว้ในระบบ
              </p>
            </div>

            {loginError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="login-st-id"
                  className="block text-sm font-medium text-[#315C85] mb-1.5"
                >
                  รหัสนักศึกษา (st_id)
                </label>
                <input
                  id="login-st-id"
                  type="text"
                  inputMode="numeric"
                  value={loginStId}
                  onChange={(e) => setLoginStId(e.target.value)}
                  placeholder="เช่น 68208103019"
                  className="w-full rounded-lg border border-[#C4D7E8] bg-white px-3.5 py-2.5 font-mono text-sm text-[#1D3557] placeholder:text-[#8CA4BC] focus:border-[#2E86C1] focus:outline-none focus:ring-2 focus:ring-[#2E86C1]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="login-dob"
                  className="block text-sm font-medium text-[#315C85] mb-1.5"
                >
                  วันเดือนปีเกิด 8 หลัก ววดดปปปป (รหัสผ่าน)
                </label>
                <div className="relative">
                  <input
                    id="login-dob"
                    type={showLoginDob ? 'text' : 'password'}
                    inputMode="numeric"
                    maxLength={8}
                    value={loginDob}
                    onChange={(e) => setLoginDob(e.target.value.replace(/\D/g, '').slice(0, 8))}
                    placeholder="เช่น 29102534"
                    className="w-full rounded-lg border border-[#C4D7E8] bg-white px-3.5 py-2.5 pr-11 font-mono text-sm text-[#1D3557] placeholder:text-[#8CA4BC] focus:border-[#2E86C1] focus:outline-none focus:ring-2 focus:ring-[#2E86C1]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginDob((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#69839E] hover:bg-[#EDF5FD] hover:text-[#1D3557]"
                    aria-label={showLoginDob ? 'ซ่อนวันเดือนปีเกิด' : 'แสดงวันเดือนปีเกิด'}
                  >
                    {showLoginDob ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-[#5E7B99]">
                  ตัวอย่าง: เกิดวันที่ 29 ตุลาคม 2534 ให้กรอก <span className="font-mono text-[#315C85]">29102534</span>
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="submit"
                disabled={isLoggingIn}
                className="min-h-[44px] w-full sm:w-auto rounded-lg bg-[#315C85] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#25486A] disabled:opacity-60 whitespace-nowrap"
              >
                {isLoggingIn ? 'กำลังตรวจสอบข้อมูล...' : 'เข้าสู่ระบบ'}
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className="text-sm font-medium text-[#2E86C1] hover:underline text-center"
              >
                ยังไม่มีบัญชีนักศึกษา? สมัครสมาชิกใหม่
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterPreSubmit} noValidate className="p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[#2E86C1]">
                <UserPlus className="h-5 w-5" />
                <h2 className="font-display text-xl font-bold text-[#1D3557]">
                  สมัครสมาชิกใหม่ (ตาราง member)
                </h2>
              </div>
              <p className="text-sm text-[#4A6582]">
                ข้อมูลจะถูกตรวจสอบความถูกต้องและบันทึกลงใน Google Sheets อัตโนมัติ
              </p>
            </div>

            {regGlobalError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{regGlobalError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="reg-st-id"
                  className="block text-sm font-medium text-[#315C85] mb-1.5"
                >
                  รหัสนักศึกษา (st_id) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="reg-st-id"
                  type="text"
                  inputMode="numeric"
                  value={regForm.st_id}
                  onChange={(e) => {
                    setRegForm({ ...regForm, st_id: e.target.value });
                    if (regFieldErrors.st_id) setRegFieldErrors({ ...regFieldErrors, st_id: '' });
                  }}
                  placeholder="เช่น 68208103019 (ห้ามซ้ำ)"
                  className={`w-full rounded-lg border px-3.5 py-2.5 font-mono text-sm text-[#1D3557] placeholder:text-[#8CA4BC] focus:outline-none focus:ring-2 ${
                    regFieldErrors.st_id
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-[#C4D7E8] focus:border-[#2E86C1] focus:ring-[#2E86C1]/20'
                  }`}
                />
                {regFieldErrors.st_id && (
                  <p className="mt-1 text-xs text-rose-600">{regFieldErrors.st_id}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-prefix"
                  className="block text-sm font-medium text-[#315C85] mb-1.5"
                >
                  คำนำหน้าชื่อ (prefix) <span className="text-rose-600">*</span>
                </label>
                <select
                  id="reg-prefix"
                  value={regForm.prefix}
                  onChange={(e) => setRegForm({ ...regForm, prefix: e.target.value })}
                  className="w-full rounded-lg border border-[#C4D7E8] bg-white px-3.5 py-2.5 text-sm text-[#1D3557] focus:border-[#2E86C1] focus:outline-none focus:ring-2 focus:ring-[#2E86C1]/20"
                >
                  {PREFIX_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                {regFieldErrors.prefix && (
                  <p className="mt-1 text-xs text-rose-600">{regFieldErrors.prefix}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-dob"
                  className="block text-sm font-medium text-[#315C85] mb-1.5"
                >
                  วันเดือนปีเกิด 8 หลัก (dob) <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <input
                    id="reg-dob"
                    type={showRegDob ? 'text' : 'password'}
                    inputMode="numeric"
                    maxLength={8}
                    value={regForm.dob}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 8);
                      setRegForm({ ...regForm, dob: val });
                      if (regFieldErrors.dob) setRegFieldErrors({ ...regFieldErrors, dob: '' });
                    }}
                    placeholder="ววดดปปปป เช่น 29102534"
                    className={`w-full rounded-lg border px-3.5 py-2.5 pr-11 font-mono text-sm text-[#1D3557] placeholder:text-[#8CA4BC] focus:outline-none focus:ring-2 ${
                      regFieldErrors.dob
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-[#C4D7E8] focus:border-[#2E86C1] focus:ring-[#2E86C1]/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegDob((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#69839E] hover:bg-[#EDF5FD] hover:text-[#1D3557]"
                    aria-label={showRegDob ? 'ซ่อนวันเดือนปีเกิด' : 'แสดงวันเดือนปีเกิด'}
                  >
                    {showRegDob ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {regFieldErrors.dob ? (
                  <p className="mt-1 text-xs text-rose-600">{regFieldErrors.dob}</p>
                ) : (
                  <p className="mt-1 text-xs text-[#5E7B99]">ใช้เป็นรหัสผ่านในการเข้าสู่ระบบ</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-sm font-medium text-[#315C85] mb-1.5"
                >
                  ชื่อนักศึกษา (name) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={regForm.name}
                  onChange={(e) => {
                    setRegForm({ ...regForm, name: e.target.value });
                    if (regFieldErrors.name) setRegFieldErrors({ ...regFieldErrors, name: '' });
                  }}
                  placeholder="ชื่อภาษาไทย (ไม่ต้องใส่คำนำหน้า)"
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1D3557] placeholder:text-[#8CA4BC] focus:outline-none focus:ring-2 ${
                    regFieldErrors.name
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-[#C4D7E8] focus:border-[#2E86C1] focus:ring-[#2E86C1]/20'
                  }`}
                />
                {regFieldErrors.name && (
                  <p className="mt-1 text-xs text-rose-600">{regFieldErrors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-lname"
                  className="block text-sm font-medium text-[#315C85] mb-1.5"
                >
                  นามสกุลนักศึกษา (lname) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="reg-lname"
                  type="text"
                  value={regForm.lname}
                  onChange={(e) => {
                    setRegForm({ ...regForm, lname: e.target.value });
                    if (regFieldErrors.lname) setRegFieldErrors({ ...regFieldErrors, lname: '' });
                  }}
                  placeholder="นามสกุลภาษาไทย"
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1D3557] placeholder:text-[#8CA4BC] focus:outline-none focus:ring-2 ${
                    regFieldErrors.lname
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-[#C4D7E8] focus:border-[#2E86C1] focus:ring-[#2E86C1]/20'
                  }`}
                />
                {regFieldErrors.lname && (
                  <p className="mt-1 text-xs text-rose-600">{regFieldErrors.lname}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-sm font-medium text-[#315C85] mb-1.5"
                >
                  อีเมล (email) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={regForm.email}
                  onChange={(e) => {
                    setRegForm({ ...regForm, email: e.target.value });
                    if (regFieldErrors.email) setRegFieldErrors({ ...regFieldErrors, email: '' });
                  }}
                  placeholder="example@kmpht.ac.th"
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1D3557] placeholder:text-[#8CA4BC] focus:outline-none focus:ring-2 ${
                    regFieldErrors.email
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-[#C4D7E8] focus:border-[#2E86C1] focus:ring-[#2E86C1]/20'
                  }`}
                />
                {regFieldErrors.email && (
                  <p className="mt-1 text-xs text-rose-600">{regFieldErrors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-course"
                  className="block text-sm font-medium text-[#315C85] mb-1.5"
                >
                  หลักสูตร / สาขาวิชา (course) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="reg-course"
                  type="text"
                  value={regForm.course}
                  onChange={(e) => {
                    setRegForm({ ...regForm, course: e.target.value });
                    if (regFieldErrors.course) setRegFieldErrors({ ...regFieldErrors, course: '' });
                  }}
                  placeholder="เช่น เทคโนโลยีสารสนเทศทางสุขภาพ"
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1D3557] placeholder:text-[#8CA4BC] focus:outline-none focus:ring-2 ${
                    regFieldErrors.course
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-[#C4D7E8] focus:border-[#2E86C1] focus:ring-[#2E86C1]/20'
                  }`}
                />
                {regFieldErrors.course && (
                  <p className="mt-1 text-xs text-rose-600">{regFieldErrors.course}</p>
                )}
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="submit"
                className="min-h-[44px] w-full sm:w-auto rounded-lg bg-[#315C85] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#25486A] whitespace-nowrap"
              >
                สมัครสมาชิกและบันทึกข้อมูล
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-sm font-medium text-[#2E86C1] hover:underline text-center"
              >
                มีบัญชีแล้ว? เข้าสู่ระบบที่นี่
              </button>
            </div>
          </form>
        )}
      </div>

      <ConfirmModal
        isOpen={isConfirmOpen}
        title="ยืนยันการบันทึกข้อมูลสมาชิก"
        description="ระบบจะบันทึกข้อมูลนักศึกษาใหม่ลงในแท็บ member ของ Google Sheets กรุณาตรวจสอบความถูกต้องของข้อมูลด้านล่าง"
        details={[
          { label: 'รหัสนักศึกษา (st_id)', value: regForm.st_id.trim() },
          {
            label: 'ชื่อ-นามสกุล',
            value: `${regForm.prefix} ${regForm.name.trim()} ${regForm.lname.trim()}`,
          },
          { label: 'วันเดือนปีเกิด (dob)', value: regForm.dob.trim() },
          { label: 'อีเมล', value: regForm.email.trim() },
          { label: 'หลักสูตร / สาขาวิชา', value: regForm.course.trim() },
        ]}
        confirmLabel="ยืนยันสมัครสมาชิก"
        isSubmitting={isRegistering}
        onConfirm={handleConfirmRegister}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </section>
  );
};
