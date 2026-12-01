import React from 'react';
import { LogOut, UserCheck } from 'lucide-react';
import { AppView, Member } from '../types/sleep';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  currentMember: Member | null;
  onLogoutStudent: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  currentMember,
  onLogoutStudent,
}) => {
  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'dashboard', label: 'แดชบอร์ดสถิติ' },
    { id: 'assessment', label: 'ทำแบบประเมิน' },
    { id: 'history', label: 'ประวัติการประเมิน' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#D2E2F0] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="font-display text-lg font-bold tracking-tight text-[#1D3557] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#315C85] rounded"
        >
          SleepWell ISI
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium" aria-label="เมนูหลัก">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#2E86C1] font-semibold'
                    : 'text-[#4A6582] hover:text-[#1D3557]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-[#2E86C1]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {currentMember ? (
            <button
              type="button"
              onClick={onLogoutStudent}
              title={`ออกจากระบบ (${currentMember.prefix}${currentMember.name} ${currentMember.lname})`}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#C7DAEC] bg-white px-4 py-2 text-xs font-semibold text-[#1D3557] transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 whitespace-nowrap shrink-0"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#2E86C1]" />
              <span className="max-w-[140px] truncate">{currentMember.name}</span>
              <span aria-hidden="true" className="text-[#C7DAEC]">|</span>
              <LogOut className="h-3.5 w-3.5" />
              <span>ออกจากระบบ</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="inline-flex min-h-[40px] items-center rounded-lg bg-[#315C85] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#25486A] whitespace-nowrap shrink-0"
            >
              เข้าสู่ระบบนักศึกษา
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile navigation row (within 15% sticky height cap) */}
      <nav
        className="flex md:hidden items-center justify-around border-t border-[#E4EEF7] bg-[#F2F7FC]/95 px-2 py-1.5"
        aria-label="เมนูมือถือ"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-white text-[#2E86C1] shadow-xs font-semibold'
                  : 'text-[#4A6582] hover:text-[#1D3557]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
