import React, { useState } from 'react';
import {
  BookOpen,
  FileText,
  LayoutDashboard,
  Layers,
  Menu,
  Plus,
  Stethoscope,
  X,
} from 'lucide-react';
import type { AppView } from '../types/clinical';

interface AppShellProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onStartNewCase: () => void;
  onLoadSampleCase: () => void;
  breadcrumbTitle?: string;
  hasActiveReport: boolean;
  savedCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'case-form', label: 'Case Analysis', icon: Stethoscope },
  { id: 'report', label: 'Latest Report', icon: FileText },
  { id: 'methodology', label: 'Methodology', icon: BookOpen },
  { id: 'architecture', label: 'API Blueprint', icon: Layers },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeView,
  onNavigate,
  onStartNewCase,
  onLoadSampleCase,
  breadcrumbTitle,
  hasActiveReport,
  savedCount,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const viewLabel =
    activeView === 'dashboard'
      ? 'Overview'
      : activeView === 'case-form'
        ? breadcrumbTitle || 'New Clinical Case'
        : activeView === 'report'
          ? breadcrumbTitle || 'Analysis Report'
          : activeView === 'methodology'
            ? 'About & Methodology'
            : 'API Blueprint';

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="text-left font-display text-[17px] font-bold tracking-tight text-navy-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            CLINICLENS AI
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isDisabled = item.id === 'report' && !hasActiveReport;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={isDisabled}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-navy-900 text-white'
                    : isDisabled
                      ? 'text-slate-300 cursor-not-allowed'
                      : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100 cursor-pointer'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'dashboard' && (
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isActive ? 'text-teal-100' : 'text-slate-400'
                    }`}
                  >
                    {savedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <button
            type="button"
            onClick={() => {
              onLoadSampleCase();
              setMobileMenuOpen(false);
            }}
            className="w-full py-2 px-3 rounded-lg border border-slate-200 text-xs font-medium text-navy-900 bg-white hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Load Sample Case
          </button>
          <p className="text-[11px] leading-relaxed text-slate-500 px-1">
            Educational research prototype. Not clinically validated or for patient care.
          </p>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 bg-navy-950/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="font-display text-base font-bold tracking-tight text-navy-900 whitespace-nowrap shrink-0">
                CLINICLENS AI
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-500 hover:text-navy-900 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isDisabled = item.id === 'report' && !hasActiveReport;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-navy-900 text-white'
                        : isDisabled
                          ? 'text-slate-300 cursor-not-allowed'
                          : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100 cursor-pointer'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200 space-y-3">
              <button
                type="button"
                onClick={() => {
                  onLoadSampleCase();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 px-3 rounded-lg border border-slate-200 text-xs font-medium text-navy-900 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Load Sample Case
              </button>
              <p className="text-xs leading-relaxed text-slate-500">
                Educational prototype. Not for clinical care.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="no-print h-16 bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-navy-900 rounded-md cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className="hidden sm:inline text-slate-500 hover:text-navy-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                CLINICLENS AI
              </button>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-navy-900 truncate max-w-[180px] sm:max-w-[360px]">
                {viewLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartNewCase}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 text-white text-xs sm:text-sm font-medium hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Start New Case</span>
          </button>
        </header>

        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
};
