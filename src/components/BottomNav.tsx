import React, { useState, useEffect } from 'react';
import { useLedger } from '../context/LedgerContext';
import { NavigationTab } from '../types';
import {
  Home,
  Users,
  Mic,
  Receipt,
  BarChart3,
  Plus
} from 'lucide-react';

export const BottomNav: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    startVoiceSession,
    setSelectedCustomerId,
    t
  } = useLedger();

  // Detect virtual keyboard state on mobile so the bottom bar never obscures text fields
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    const handleFocus = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        setIsKeyboardOpen(true);
      }
    };

    const handleBlur = () => {
      setIsKeyboardOpen(false);
    };

    window.addEventListener('focusin', handleFocus);
    window.addEventListener('focusout', handleBlur);

    // Also monitor visualViewport if supported
    if (window.visualViewport) {
      const handleResize = () => {
        if (window.visualViewport) {
          const isShrunk = window.visualViewport.height < window.innerHeight * 0.75;
          setIsKeyboardOpen(isShrunk);
        }
      };
      window.visualViewport.addEventListener('resize', handleResize);
      return () => {
        window.removeEventListener('focusin', handleFocus);
        window.removeEventListener('focusout', handleBlur);
        window.visualViewport?.removeEventListener('resize', handleResize);
      };
    }

    return () => {
      window.removeEventListener('focusin', handleFocus);
      window.removeEventListener('focusout', handleBlur);
    };
  }, []);

  const handleTabClick = (tab: NavigationTab) => {
    setActiveTab(tab);
    if (tab !== 'customers') {
      setSelectedCustomerId(null);
    }
  };

  // Check active tab state
  const isHomeActive = activeTab === 'dashboard';
  const isCustomersActive = activeTab === 'customers';
  const isHistoryActive = activeTab === 'history';
  const isReportsActive = activeTab === 'summary';

  return (
    <nav
      role="navigation"
      aria-label="Main Bottom Navigation"
      className={`fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 transition-transform duration-200 ease-in-out ${
        isKeyboardOpen ? 'translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
      } shadow-[0_-4px_20px_rgba(0,0,0,0.05)]`}
      style={{
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), var(--safe-area-inset-bottom, 0px), 0.35rem)'
      }}
    >
      <div className="max-w-md sm:max-w-xl mx-auto px-2 sm:px-6 flex items-center justify-around h-16 relative">
        {/* 1. Home */}
        <button
          onClick={() => handleTabClick('dashboard')}
          aria-label={t('nav.homeTab') || t('nav.dashboardTab')}
          aria-current={isHomeActive ? 'page' : undefined}
          className={`flex-1 flex flex-col items-center justify-center min-w-[52px] py-1.5 rounded-xl transition-all duration-150 active:scale-95 group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
            isHomeActive
              ? 'text-emerald-700 font-bold'
              : 'text-slate-500 hover:text-slate-800 font-medium'
          }`}
        >
          <div className="relative">
            <Home
              className={`w-5 h-5 sm:w-5 sm:h-5 transition-transform duration-150 ${
                isHomeActive ? 'stroke-[2.5] scale-105' : 'stroke-[1.8]'
              }`}
            />
            {isHomeActive && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-emerald-600" />
            )}
          </div>
          <span className="text-[10px] sm:text-[11px] tracking-tight mt-1 truncate max-w-[64px]">
            {t('nav.homeTab') || t('nav.dashboardTab')}
          </span>
        </button>

        {/* 2. Customers */}
        <button
          onClick={() => handleTabClick('customers')}
          aria-label={t('nav.customersTab')}
          aria-current={isCustomersActive ? 'page' : undefined}
          className={`flex-1 flex flex-col items-center justify-center min-w-[52px] py-1.5 rounded-xl transition-all duration-150 active:scale-95 group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
            isCustomersActive
              ? 'text-emerald-700 font-bold'
              : 'text-slate-500 hover:text-slate-800 font-medium'
          }`}
        >
          <div className="relative">
            <Users
              className={`w-5 h-5 sm:w-5 sm:h-5 transition-transform duration-150 ${
                isCustomersActive ? 'stroke-[2.5] scale-105' : 'stroke-[1.8]'
              }`}
            />
            {isCustomersActive && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-emerald-600" />
            )}
          </div>
          <span className="text-[10px] sm:text-[11px] tracking-tight mt-1 truncate max-w-[64px]">
            {t('nav.customersTab')}
          </span>
        </button>

        {/* 3. Center Prominent Action: Voice / Add Transaction */}
        <div className="flex-1 flex flex-col items-center justify-center relative -top-2.5">
          <button
            onClick={startVoiceSession}
            aria-label={t('nav.voiceAddTab') || t('nav.speakBtn')}
            title="Press Space or tap to speak transaction"
            className="group relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white shadow-md shadow-emerald-700/25 border-2 border-white flex items-center justify-center active:scale-90 transition-all duration-150 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            {/* Ambient subtle pulse effect */}
            <span className="absolute inset-0 rounded-2xl bg-emerald-600/30 animate-ping pointer-events-none opacity-40 duration-1000" />
            
            <div className="relative flex items-center justify-center">
              <Mic className="w-5 h-5 sm:w-6 sm:h-6 text-white group-hover:scale-110 transition-transform stroke-[2.2]" />
              <div className="absolute -top-1 -right-1 bg-white text-emerald-800 rounded-full w-3.5 h-3.5 flex items-center justify-center shadow-xs">
                <Plus className="w-2.5 h-2.5 stroke-[3]" />
              </div>
            </div>
          </button>
          <span className="text-[10px] sm:text-[11px] font-bold text-slate-800 mt-0.5 tracking-tight truncate max-w-[80px] text-center">
            {t('nav.voiceAddTab') || t('nav.speakBtn')}
          </span>
        </div>

        {/* 4. History */}
        <button
          onClick={() => handleTabClick('history')}
          aria-label={t('nav.transactionsTab') || t('nav.historyTab')}
          aria-current={isHistoryActive ? 'page' : undefined}
          className={`flex-1 flex flex-col items-center justify-center min-w-[52px] py-1.5 rounded-xl transition-all duration-150 active:scale-95 group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
            isHistoryActive
              ? 'text-emerald-700 font-bold'
              : 'text-slate-500 hover:text-slate-800 font-medium'
          }`}
        >
          <div className="relative">
            <Receipt
              className={`w-5 h-5 sm:w-5 sm:h-5 transition-transform duration-150 ${
                isHistoryActive ? 'stroke-[2.5] scale-105' : 'stroke-[1.8]'
              }`}
            />
            {isHistoryActive && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-emerald-600" />
            )}
          </div>
          <span className="text-[10px] sm:text-[11px] tracking-tight mt-1 truncate max-w-[64px]">
            {t('nav.transactionsTab') || t('nav.historyTab')}
          </span>
        </button>

        {/* 5. Reports */}
        <button
          onClick={() => handleTabClick('summary')}
          aria-label={t('nav.reportsTab') || t('nav.summaryTab')}
          aria-current={isReportsActive ? 'page' : undefined}
          className={`flex-1 flex flex-col items-center justify-center min-w-[52px] py-1.5 rounded-xl transition-all duration-150 active:scale-95 group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
            isReportsActive
              ? 'text-emerald-700 font-bold'
              : 'text-slate-500 hover:text-slate-800 font-medium'
          }`}
        >
          <div className="relative">
            <BarChart3
              className={`w-5 h-5 sm:w-5 sm:h-5 transition-transform duration-150 ${
                isReportsActive ? 'stroke-[2.5] scale-105' : 'stroke-[1.8]'
              }`}
            />
            {isReportsActive && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-emerald-600" />
            )}
          </div>
          <span className="text-[10px] sm:text-[11px] tracking-tight mt-1 truncate max-w-[64px]">
            {t('nav.reportsTab') || t('nav.summaryTab')}
          </span>
        </button>
      </div>
    </nav>
  );
};
