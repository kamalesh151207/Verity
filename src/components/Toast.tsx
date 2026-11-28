import React from 'react';
import { useLedger } from '../context/LedgerContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toastMessage, clearToast } = useLedger();

  if (!toastMessage) return null;

  const { type, text } = toastMessage;

  return (
    <div
      role="alert"
      aria-live="polite"
      className="fixed bottom-20 sm:bottom-6 right-0 sm:right-6 left-0 sm:left-auto z-50 max-w-md w-full px-4 pointer-events-none"
    >
      <div
        className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-lg border text-xs sm:text-sm font-medium ${
          type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
            : type === 'error'
            ? 'bg-rose-50 border-rose-200 text-rose-950'
            : 'bg-slate-900 border-slate-800 text-white'
        }`}
      >
        <div className="flex-shrink-0 mt-0.5">
          {type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          {type === 'error' && <AlertCircle className="w-4 h-4 text-rose-600" />}
          {type === 'info' && <Info className="w-4 h-4 text-slate-300" />}
        </div>
        <div className="flex-1 font-semibold leading-snug">{text}</div>
        <button
          onClick={clearToast}
          className="flex-shrink-0 text-slate-400 hover:text-slate-600 p-1"
          aria-label="Dismiss message"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
