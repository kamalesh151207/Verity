import React from 'react';
import { useLedger } from '../context/LedgerContext';
import { Settings } from 'lucide-react';

interface SettingsButtonProps {
  className?: string;
}

export const SettingsButton: React.FC<SettingsButtonProps> = ({ className = '' }) => {
  const { setActiveTab, setSelectedCustomerId, t } = useLedger();

  return (
    <button
      onClick={() => {
        setActiveTab('settings');
        setSelectedCustomerId(null);
      }}
      aria-label={t('nav.settingsTab') || 'Settings'}
      title={t('nav.settingsTab') || 'Settings'}
      className={`p-2 sm:px-2.5 sm:py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600 hover:text-slate-900 shadow-2xs transition-all active:scale-95 flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 flex-shrink-0 ${className}`}
    >
      <Settings className="w-4 h-4 text-slate-600" />
      <span className="text-xs font-semibold hidden md:inline text-slate-700">
        {t('nav.settingsTab') || 'Settings'}
      </span>
    </button>
  );
};

export default SettingsButton;
