import React from 'react';
import { useLedger } from '../context/LedgerContext';
import {
  Check,
  Edit3,
  X,
  ArrowUpRight,
  ArrowDownLeft,
  ShieldCheck,
  Volume2,
  VolumeX,
  RotateCcw
} from 'lucide-react';

export const TransactionConfirmationCard: React.FC = () => {
  const {
    pendingTransaction,
    confirmPendingTransaction,
    cancelPendingTransaction,
    setEditModalOpen,
    isSaving,
    isSpeaking,
    speakText,
    stopSpeaking,
    hasVoiceForCurrentLanguage,
    t,
    formatCurrency
  } = useLedger();

  if (!pendingTransaction) return null;

  const { customer, amount, type, spokenPhrase } = pendingTransaction;
  const isCredit = type === 'credit';
  const previousBalance = customer.balance;
  const newBalance = isCredit ? previousBalance + amount : Math.max(0, previousBalance - amount);

  const confirmationSentence = isCredit
    ? t('confirmation.creditPromptSentence', { amount, name: customer.name })
    : t('confirmation.repaymentPromptSentence', { amount, name: customer.name });

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden p-5 sm:p-6 text-slate-900 transition-all">
      {/* Header Notice */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-900 bg-amber-50 border border-amber-200/60 px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
            {t('confirmation.confirmationRequired')}
          </span>
        </div>
        <span className="text-[11px] text-slate-400 font-medium tabular-nums">
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      {/* Spoken Question & Audio Controls */}
      <div className="mt-4 p-4 bg-slate-50/70 border border-slate-200/80 rounded-xl">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {t('confirmation.promptReadAloud')}
          </span>

          {/* Visible Audio Controls: Stop Speaking / Replay */}
          <div className="flex items-center gap-1.5">
            {isSpeaking ? (
              <button
                onClick={stopSpeaking}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 hover:bg-rose-200 text-xs font-bold transition-colors shadow-2xs"
                title={t('confirmation.stopSpeakingBtn')}
              >
                <VolumeX className="w-3.5 h-3.5 text-rose-700" />
                <span>{t('confirmation.stopSpeakingBtn')}</span>
              </button>
            ) : (
              <button
                onClick={() => speakText(confirmationSentence)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors shadow-2xs"
                title={t('confirmation.replayAudioBtn')}
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
                <span>{t('confirmation.replayAudioBtn')}</span>
              </button>
            )}
          </div>
        </div>

        <p className="text-base sm:text-lg font-bold text-slate-900 mt-2 leading-snug">
          “{confirmationSentence}”
        </p>

        {!hasVoiceForCurrentLanguage && (
          <p className="text-[11px] text-slate-500 mt-2 italic bg-white p-2 rounded-lg border border-slate-200">
            {t('voiceModal.ttsNotAvailableNotice')}
          </p>
        )}

        {spokenPhrase && (
          <p className="text-xs text-slate-400 mt-2 italic">
            {t('confirmation.understoodFrom')} &ldquo;{spokenPhrase}&rdquo;
          </p>
        )}
      </div>

      {/* Transaction Details: Customer & Amount Grid */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Customer Info Card */}
        <div className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200/80 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
            {customer.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              {t('confirmation.customerLabel')}
            </span>
            <div className="text-sm font-bold text-slate-900 truncate">{customer.name}</div>
            <div className="text-[11px] text-slate-500">{customer.phone}</div>
          </div>
        </div>

        {/* Transaction Type & Amount */}
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between ${
            isCredit
              ? 'bg-rose-50/70 border-rose-200 text-rose-950'
              : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
          }`}
        >
          <div>
            <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider">
              {isCredit ? (
                <>
                  <ArrowUpRight className="w-3.5 h-3.5 text-rose-700" />
                  <span className="text-rose-800">{t('confirmation.creditSaleLabel')}</span>
                </>
              ) : (
                <>
                  <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="text-emerald-800">{t('confirmation.repaymentLabel')}</span>
                </>
              )}
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5">
              {isCredit ? t('confirmation.creditSaleDesc') : t('confirmation.repaymentDesc')}
            </p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-extrabold tracking-tight tabular-nums">
              {formatCurrency(amount)}
            </span>
          </div>
        </div>
      </div>

      {/* Financial Trajectory: Previous Balance ➔ Resulting Balance */}
      <div className="mt-3 p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl flex items-center justify-between text-xs sm:text-sm">
        <div>
          <span className="text-slate-500 font-medium">{t('confirmation.previousBalanceLabel')}: </span>
          <span className="font-bold text-slate-900 tabular-nums">{formatCurrency(previousBalance)}</span>
        </div>
        <div className="text-slate-400 font-bold px-2">➔</div>
        <div>
          <span className="text-slate-500 font-medium">{t('confirmation.resultingBalanceLabel')}: </span>
          <span className={`font-extrabold tabular-nums ${isCredit ? 'text-rose-700' : 'text-emerald-700'}`}>
            {formatCurrency(newBalance)}
          </span>
        </div>
      </div>

      {/* Safety Notice */}
      <p className="text-[11px] text-slate-400 text-center mt-3">
        {t('confirmation.notSavedWarning')}
      </p>

      {/* Action Buttons: Confirm & Save, Edit Details, Cancel */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {/* Edit Button */}
        <button
          onClick={() => setEditModalOpen(true)}
          disabled={isSaving}
          className="order-2 sm:order-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 bg-white text-slate-700 font-bold text-xs shadow-2xs transition-all"
          aria-label={t('confirmation.editDetailsBtn')}
        >
          <Edit3 className="w-3.5 h-3.5 text-slate-500" />
          <span>{t('confirmation.editDetailsBtn')}</span>
        </button>

        {/* Cancel Button */}
        <button
          onClick={cancelPendingTransaction}
          disabled={isSaving}
          className="order-3 sm:order-2 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-700 font-bold text-xs transition-all"
          aria-label={t('confirmation.cancelBtn')}
        >
          <X className="w-3.5 h-3.5 text-rose-600" />
          <span>{t('confirmation.cancelBtn')}</span>
        </button>

        {/* Primary Confirm & Save Button */}
        <button
          onClick={confirmPendingTransaction}
          disabled={isSaving}
          className="order-1 sm:order-3 flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs sm:text-sm shadow-xs transition-all active:scale-95 disabled:opacity-50"
          aria-label={t('confirmation.confirmAndSaveBtn')}
        >
          {isSaving ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Check className="w-4 h-4 text-white stroke-[2.5]" />
          )}
          <span>{isSaving ? t('confirmation.saving') : t('confirmation.confirmAndSaveBtn')}</span>
        </button>
      </div>
    </div>
  );
};
