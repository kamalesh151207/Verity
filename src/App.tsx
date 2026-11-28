import React, { useEffect } from 'react';
import { LedgerProvider, useLedger } from './context/LedgerContext';
import { BottomNav } from './components/BottomNav';
import { DashboardView } from './views/DashboardView';
import { CustomerListView } from './views/CustomerListView';
import { HistoryView } from './views/HistoryView';
import { DailySummaryView } from './views/DailySummaryView';
import { SettingsView } from './views/SettingsView';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { EditTransactionModal } from './components/EditTransactionModal';
import { Toast } from './components/Toast';
import { WifiOff } from 'lucide-react';

const MainLayout: React.FC = () => {
  const {
    activeTab,
    startVoiceSession,
    voiceModalOpen,
    isOnline,
    t
  } = useLedger();

  // Global hotkey: Space bar triggers voice assistant (when not inside form controls)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInputField =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;

      if (isInputField) return;

      if (e.code === 'Space' && !voiceModalOpen) {
        e.preventDefault();
        startVoiceSession();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [voiceModalOpen, startVoiceSession]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-emerald-100 selection:text-emerald-950 font-sans antialiased relative">
      {/* Offline Alert Banner (Only when disconnected, properly padded below status bar) */}
      {!isOnline && (
        <div 
          className="bg-amber-500 text-slate-950 text-xs py-1.5 px-4 text-center flex items-center justify-center gap-1.5 font-bold shadow-xs sticky top-0 z-50"
          style={{
            paddingTop: 'calc(max(env(safe-area-inset-top, 0px), var(--safe-area-inset-top, 0px)) + 0.35rem)'
          }}
        >
          <WifiOff className="w-3.5 h-3.5" />
          <span>{t('nav.offlineBadge')}</span>
        </div>
      )}

      {/* Main Content Area: Guaranteed safe-area padding below Android status bar and above bottom navigation */}
      <main 
        className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 page-transition"
        style={{
          paddingTop: 'calc(max(env(safe-area-inset-top, 0px), var(--safe-area-inset-top, 0px)) + 0.75rem)',
          paddingLeft: 'max(env(safe-area-inset-left, 0px), var(--safe-area-inset-left, 0px), 0.875rem)',
          paddingRight: 'max(env(safe-area-inset-right, 0px), var(--safe-area-inset-right, 0px), 0.875rem)',
          paddingBottom: 'calc(max(env(safe-area-inset-bottom, 0px), var(--safe-area-inset-bottom, 0px)) + 6.75rem)'
        }}
      >
        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'customers' && <CustomerListView />}
        {activeTab === 'history' && <HistoryView />}
        {activeTab === 'summary' && <DailySummaryView />}
        {(activeTab === 'settings' || activeTab === 'backup') && <SettingsView />}
      </main>

      {/* Primary Fixed Bottom Navigation (All Devices) */}
      <BottomNav />

      {/* Modals & Overlays */}
      <VoiceAssistantModal />
      <EditTransactionModal />
      <Toast />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <LedgerProvider>
      <MainLayout />
    </LedgerProvider>
  );
};

export default App;
