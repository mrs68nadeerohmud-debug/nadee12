import { useCallback, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { AlertCircle, CheckCircle2, LogOut } from 'lucide-react';
import { AssessmentForm } from './components/AssessmentForm';
import { AuthPanel } from './components/AuthPanel';
import { DashboardView } from './components/DashboardView';
import { Footer } from './components/Footer';
import { GoogleConnectView } from './components/GoogleConnectView';
import { HistoryView } from './components/HistoryView';
import { Navbar } from './components/Navbar';
import { ResultView } from './components/ResultView';
import {
  ASSESSMENT_LOG_SHEET_NAME,
  MEMBER_SHEET_NAME,
} from './constants/assessment';
import {
  clearAccessToken,
  getAccessToken,
  googleSignIn,
  initAuth,
  logoutGoogle,
} from './services/firebaseAuth';
import {
  SheetsApiError,
  ensureSheetsInitialized,
  fetchAssessmentLogs,
  fetchMembers,
  registerMemberInSheet,
  saveAssessmentLogToSheet,
  verifyMemberLoginInSheet,
} from './services/googleSheets';
import { AppView, AssessmentLog, Member } from './types/sleep';

export default function App() {
  const [needsGoogleAuth, setNeedsGoogleAuth] = useState(true);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [isConnectingGoogle, setIsConnectingGoogle] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);

  const [sheetTitles, setSheetTitles] = useState({
    memberSheet: MEMBER_SHEET_NAME,
    assessmentSheet: ASSESSMENT_LOG_SHEET_NAME,
  });

  const [members, setMembers] = useState<Member[]>([]);
  const [logs, setLogs] = useState<AssessmentLog[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [currentMember, setCurrentMember] = useState<Member | null>(null);
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [pendingView, setPendingView] = useState<AppView | null>(null);
  const [latestResult, setLatestResult] = useState<AssessmentLog | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 4500);
  }, []);

  const handleSheetsError = useCallback((err: unknown, fallbackMessage: string) => {
    if (err instanceof SheetsApiError && err.requiresReauth) {
      clearAccessToken();
      setNeedsGoogleAuth(true);
      setGoogleAuthError(err.message);
      return err.message;
    }
    const msg = err instanceof Error ? err.message : fallbackMessage;
    setGlobalError(msg);
    return msg;
  }, []);

  const loadAllSheetData = useCallback(
    async (token: string) => {
      setIsLoadingData(true);
      setGlobalError(null);
      try {
        const resolved = await ensureSheetsInitialized(token);
        setSheetTitles({
          memberSheet: resolved.memberSheet,
          assessmentSheet: resolved.assessmentSheet,
        });
        const [memberRows, logRows] = await Promise.all([
          fetchMembers(token, resolved.memberSheet),
          fetchAssessmentLogs(token, resolved.assessmentSheet),
        ]);
        setMembers(memberRows);
        setLogs(logRows);
      } catch (err) {
        handleSheetsError(err, 'ไม่สามารถโหลดข้อมูลจาก Google Sheets ได้');
      } finally {
        setIsLoadingData(false);
      }
    },
    [handleSheetsError]
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setNeedsGoogleAuth(false);
        loadAllSheetData(token);
      },
      () => {
        setNeedsGoogleAuth(true);
      }
    );
    return () => unsubscribe();
  }, [loadAllSheetData]);

  const handleConnectGoogle = async () => {
    setIsConnectingGoogle(true);
    setGoogleAuthError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setNeedsGoogleAuth(false);
        await loadAllSheetData(result.accessToken);
      }
    } catch (err: any) {
      setGoogleAuthError(
        err?.message || 'การลงชื่อเข้าใช้ด้วย Google ถูกยกเลิกหรือเกิดข้อผิดพลาด กรุณาลองใหม่'
      );
    } finally {
      setIsConnectingGoogle(false);
    }
  };

  const handleDisconnectGoogle = async () => {
    await logoutGoogle();
    setGoogleUser(null);
    setCurrentMember(null);
    setLatestResult(null);
    setMembers([]);
    setLogs([]);
    setNeedsGoogleAuth(true);
    setActiveView('dashboard');
  };

  const handleRefresh = async () => {
    const token = getAccessToken();
    if (!token) {
      setNeedsGoogleAuth(true);
      return;
    }
    await loadAllSheetData(token);
    showToast('อัปเดตข้อมูลจาก Google Sheets เรียบร้อยแล้ว');
  };

  const handleNavigate = (view: AppView) => {
    setGlobalError(null);
    if ((view === 'assessment' || view === 'history') && !currentMember) {
      setPendingView(view);
      setActiveView('auth');
      return;
    }
    if (view === 'assessment') {
      setLatestResult(null);
    }
    setActiveView(view);
  };

  const handleStudentLogin = async (stId: string, dob: string) => {
    const token = getAccessToken();
    if (!token) {
      setNeedsGoogleAuth(true);
      throw new Error('กรุณาเชื่อมต่อ Google Sheets ใหม่อีกครั้ง');
    }

    try {
      const verified = await verifyMemberLoginInSheet(
        token,
        stId,
        dob,
        sheetTitles.memberSheet
      );
      setCurrentMember(verified);
      setLatestResult(null);
      const target = pendingView || 'assessment';
      setPendingView(null);
      setActiveView(target);
      showToast(`เข้าสู่ระบบสำเร็จ ยินดีต้อนรับ ${verified.prefix}${verified.name}`);
      // Refresh latest logs silently
      fetchAssessmentLogs(token, sheetTitles.assessmentSheet)
        .then(setLogs)
        .catch(() => {});
    } catch (err) {
      if (err instanceof SheetsApiError && err.requiresReauth) {
        handleSheetsError(err, 'สิทธิ์หมดอายุ');
      }
      throw err;
    }
  };

  const handleStudentRegister = async (memberInput: Member) => {
    const token = getAccessToken();
    if (!token) {
      setNeedsGoogleAuth(true);
      throw new Error('กรุณาเชื่อมต่อ Google Sheets ใหม่อีกครั้ง');
    }

    try {
      const created = await registerMemberInSheet(
        token,
        memberInput,
        sheetTitles.memberSheet
      );
      setMembers((prev) => [...prev, created]);
      setCurrentMember(created);
      setLatestResult(null);
      const target = pendingView || 'assessment';
      setPendingView(null);
      setActiveView(target);
      showToast('สมัครสมาชิกและบันทึกลง Google Sheets เรียบร้อยแล้ว');
    } catch (err) {
      if (err instanceof SheetsApiError && err.requiresReauth) {
        handleSheetsError(err, 'สิทธิ์หมดอายุ');
      }
      throw err;
    }
  };

  const handleLogoutStudent = () => {
    setCurrentMember(null);
    setLatestResult(null);
    setPendingView(null);
    setActiveView('dashboard');
    showToast('ออกจากระบบนักศึกษาเรียบร้อยแล้ว');
  };

  const handleSaveAssessment = async (log: AssessmentLog) => {
    const token = getAccessToken();
    if (!token) {
      setNeedsGoogleAuth(true);
      throw new Error('กรุณาเชื่อมต่อ Google Sheets ใหม่อีกครั้ง');
    }

    try {
      const saved = await saveAssessmentLogToSheet(
        token,
        log,
        sheetTitles.assessmentSheet
      );
      setLogs((prev) => [saved, ...prev]);
      setLatestResult(saved);
      showToast('บันทึกผลการประเมินลง Google Sheets เรียบร้อยแล้ว');
    } catch (err) {
      if (err instanceof SheetsApiError && err.requiresReauth) {
        handleSheetsError(err, 'สิทธิ์หมดอายุ');
      }
      throw err;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F7FC] text-[#1D3557]">
      {needsGoogleAuth ? (
        <>
          <header className="border-b border-[#D2E2F0] bg-white">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-6">
              <span className="font-display text-lg font-bold tracking-tight text-[#1D3557] whitespace-nowrap shrink-0">
                SleepWell ISI
              </span>
              <span className="text-xs text-[#5E7B99] whitespace-nowrap shrink-0">
                ระบบประเมินปัญหาการนอนหลับ
              </span>
            </div>
          </header>
          <div className="flex-1">
            <GoogleConnectView
              isConnecting={isConnectingGoogle}
              errorMessage={googleAuthError}
              onConnect={handleConnectGoogle}
            />
          </div>
          <Footer />
        </>
      ) : (
        <>
          <Navbar
            activeView={activeView}
            onNavigate={handleNavigate}
            currentMember={currentMember}
            onLogoutStudent={handleLogoutStudent}
          />

          <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
            {/* Subtle connected Google account strip */}
            <div className="mx-auto max-w-6xl mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E7B99]">
              <div className="flex flex-wrap items-center gap-2">
                <span>บัญชีเชื่อมต่อ Google Sheets: {googleUser?.email || 'เชื่อมต่อแล้ว'}</span>
                <span aria-hidden="true">·</span>
                <span>
                  ตาราง: <span className="font-mono text-[#315C85]">{sheetTitles.memberSheet}</span>,{' '}
                  <span className="font-mono text-[#315C85]">{sheetTitles.assessmentSheet}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={handleDisconnectGoogle}
                className="inline-flex items-center gap-1 text-[#4A6582] hover:text-[#1D3557] hover:underline"
              >
                <LogOut className="h-3 w-3" />
                <span>สลับบัญชี Google</span>
              </button>
            </div>

            {toastMessage && (
              <div
                role="status"
                className="mx-auto max-w-6xl mb-5 flex items-center gap-2.5 rounded-xl border border-[#8FC4ED] bg-[#E8F4FD] px-4 py-3 text-sm text-[#1D3557]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2E86C1]" />
                <span>{toastMessage}</span>
              </div>
            )}

            {globalError && (
              <div
                role="alert"
                className="mx-auto max-w-6xl mb-5 flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{globalError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setGlobalError(null)}
                  className="text-xs font-semibold underline shrink-0"
                >
                  ปิด
                </button>
              </div>
            )}

            {activeView === 'dashboard' && (
              <DashboardView
                members={members}
                logs={logs}
                currentMember={currentMember}
                isLoading={isLoadingData}
                onRefresh={handleRefresh}
                onStartAssessment={() => handleNavigate('assessment')}
                onGoToAuth={() => handleNavigate('auth')}
                onGoToHistory={() => handleNavigate('history')}
              />
            )}

            {activeView === 'auth' && (
              <div className="mx-auto max-w-2xl space-y-4">
                {pendingView && !currentMember && (
                  <div className="rounded-xl border border-[#A5CBEB] bg-[#E8F3FC] px-4 py-3 text-sm text-[#1D3557]">
                    กรุณาเข้าสู่ระบบด้วยรหัสนักศึกษา หรือสมัครสมาชิกใหม่ก่อนเข้าใช้งานส่วน{' '}
                    <span className="font-semibold">
                      {pendingView === 'assessment' ? 'ทำแบบประเมิน' : 'ประวัติการประเมิน'}
                    </span>
                  </div>
                )}
                <AuthPanel
                  onLogin={handleStudentLogin}
                  onRegister={handleStudentRegister}
                />
              </div>
            )}

            {activeView === 'assessment' && currentMember && (
              latestResult ? (
                <ResultView
                  log={latestResult}
                  member={currentMember}
                  onRetake={() => setLatestResult(null)}
                  onViewHistory={() => handleNavigate('history')}
                  onViewDashboard={() => handleNavigate('dashboard')}
                />
              ) : (
                <AssessmentForm
                  currentMember={currentMember}
                  onSaveAssessment={handleSaveAssessment}
                />
              )
            )}

            {activeView === 'history' && currentMember && (
              <HistoryView
                currentMember={currentMember}
                logs={logs}
                isLoading={isLoadingData}
                onRefresh={handleRefresh}
                onStartAssessment={() => handleNavigate('assessment')}
              />
            )}
          </main>

          <Footer />
        </>
      )}
    </div>
  );
}
