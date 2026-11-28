import React from 'react';
import { useLedger } from '../context/LedgerContext';
import {
  ArrowUpRight,
  ArrowDownLeft,
  User,
  ChevronRight,
  Volume2,
  VolumeX,
  RotateCcw
} from 'lucide-react';

export const AccountAnswerCard: React.FC = () => {
  const {
    accountAnswer,
    setSelectedCustomerId,
    setActiveTab,
    setVoiceModalOpen,
    handleManualVoiceInput,
    isSpeaking,
    speakText,
    stopSpeaking,
    hasVoiceForCurrentLanguage,
    t,
    formatCurrency,
    formatDateTime,
    language
  } = useLedger();

  if (!accountAnswer) return null;

  const { title, text, customer, transactions } = accountAnswer;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden p-5 sm:p-6 text-slate-900 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold border border-emerald-200/60">
            <User className="w-4 h-4 text-emerald-700" />
          </div>
          <div>
            <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-tight">{title}</h3>
            <span className="text-[11px] text-slate-400 font-medium">{t('answers.queryResult')}</span>
          </div>
        </div>

        {/* Audio Controls */}
        <div className="flex items-center gap-1.5">
          {isSpeaking ? (
            <button
              onClick={stopSpeaking}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 hover:bg-rose-200 text-xs font-bold transition-colors shadow-2xs"
            >
              <VolumeX className="w-3.5 h-3.5 text-rose-700" />
              <span>{t('answers.stopSpeakingBtn')}</span>
            </button>
          ) : (
            <button
              onClick={() => speakText(text)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-colors shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
              <span>{t('answers.replayAnswerBtn')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Spoken Answer Banner */}
      <div className="mt-3.5 p-4 bg-slate-50/70 border border-slate-200/80 rounded-xl">
        <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
          “{text}”
        </p>

        {!hasVoiceForCurrentLanguage && (
          <p className="text-[11px] text-slate-500 mt-2 italic bg-white p-2 rounded-lg border border-slate-200">
            {t('voiceModal.ttsNotAvailableNotice')}
          </p>
        )}
      </div>

      {/* Customer Quick Glance */}
      {customer && (
        <div className="mt-3.5 p-3.5 bg-slate-50/70 rounded-xl border border-slate-200/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              {t('customerDetail.currentBalanceLabel')}
            </span>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5 tabular-nums">
              {formatCurrency(customer.balance)}
              {customer.balance === 0 && (
                <span className="ml-2 text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  {t('common.allClear')}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => {
              setSelectedCustomerId(customer.id);
              setActiveTab('customers');
              setVoiceModalOpen(false);
            }}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 bg-white border border-slate-300 px-3 py-1.5 rounded-lg shadow-2xs transition-colors"
          >
            <span>{t('answers.viewFullLedger')}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Transactions List (if asked for history) */}
      {transactions && transactions.length > 0 && (
        <div className="mt-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            {t('dashboard.recentTxTitle')}
          </div>
          <div className="space-y-2">
            {transactions.map((tx) => {
              const isCredit = tx.type === 'credit';
              return (
                <div
                  key={tx.id}
                  className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/60 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold ${
                        isCredit ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {isCredit ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownLeft className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <span className="font-bold text-slate-900">
                        {isCredit ? t('confirmation.creditSaleLabel') : t('confirmation.repaymentLabel')}
                      </span>
                      <p className="text-[11px] text-slate-400">
                        {formatDateTime(tx.date, true)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`font-extrabold tabular-nums ${isCredit ? 'text-rose-700' : 'text-emerald-700'}`}>
                      {isCredit ? '+' : '-'} {formatCurrency(tx.amount)}
                    </span>
                    <p className="text-[10px] text-slate-400 tabular-nums">
                      {t('common.balance')}: {formatCurrency(tx.newBalance)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Action Buttons for this customer */}
      {customer && (
        <div className="mt-4 grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100">
          <button
            onClick={() => {
              const phrase =
                language === 'ta-IN'
                  ? `${customer.name} கணக்கில் 100 ரூபாய் கடன்`
                  : language === 'hi-IN'
                  ? `${customer.name} को 100 रुपये उधार`
                  : `Add 100 rupees credit to ${customer.name}`;
              handleManualVoiceInput(phrase);
            }}
            className="py-2 px-3 rounded-xl bg-rose-50/70 border border-rose-200 text-rose-900 font-bold text-xs hover:bg-rose-100/70 transition-colors flex items-center justify-center gap-1.5"
          >
            <ArrowUpRight className="w-3.5 h-3.5 text-rose-700" />
            <span>{t('answers.recordCreditQuick')}</span>
          </button>
          <button
            onClick={() => {
              const phrase =
                language === 'ta-IN'
                  ? `${customer.name} 100 ரூபாய் கொடுத்தார்`
                  : language === 'hi-IN'
                  ? `${customer.name} ने 100 रुपये दिए`
                  : `${customer.name} paid 100 rupees`;
              handleManualVoiceInput(phrase);
            }}
            className="py-2 px-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-900 font-bold text-xs hover:bg-emerald-100/70 transition-colors flex items-center justify-center gap-1.5"
          >
            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-700" />
            <span>{t('answers.recordRepayQuick')}</span>
          </button>
        </div>
      )}
    </div>
  );
};
