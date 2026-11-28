import React, { useState } from 'react';
import { useLedger } from '../context/LedgerContext';
import { Transaction } from '../types';
import { SettingsButton } from '../components/SettingsButton';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Search,
  Mic,
  RotateCcw,
  AlertTriangle,
  Receipt,
  X,
  ChevronRight
} from 'lucide-react';

export const HistoryView: React.FC = () => {
  const {
    transactions,
    setSelectedCustomerId,
    setActiveTab,
    startVoiceSession,
    undoTransaction,
    t,
    formatCurrency,
    formatDateTime
  } = useLedger();

  const [filterType, setFilterType] = useState<'all' | 'credit' | 'repayment'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [txToReverse, setTxToReverse] = useState<Transaction | null>(null);

  // Filtered transactions (newest first)
  const filtered = transactions.filter((tx) => {
    const matchesCustomer =
      tx.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.note && tx.note.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesCustomer) return false;
    if (filterType === 'credit') return tx.type === 'credit';
    if (filterType === 'repayment') return tx.type === 'repayment';
    return true;
  });

  const totalCredits = transactions
    .filter((t) => t.type === 'credit')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalRepayments = transactions
    .filter((t) => t.type === 'repayment')
    .reduce((sum, t) => sum + t.amount, 0);

  const handleConfirmReversal = () => {
    if (txToReverse) {
      undoTransaction(txToReverse.id);
      setTxToReverse(null);
    }
  };

  return (
    <div className="space-y-6 pb-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {t('history.pageTitle')}
            </h1>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
              {transactions.length} entries
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            {t('history.pageSubtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <button
            onClick={startVoiceSession}
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-xs transition-all active:scale-95"
          >
            <Mic className="w-4 h-4 text-emerald-200" />
            <span>{t('history.recordNewEntryBtn')}</span>
          </button>
          <SettingsButton />
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Total Credit Sales Recorded */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t('history.totalCreditRecorded')}
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 tabular-nums tracking-tight">
              {formatCurrency(totalCredits)}
            </div>
            <span className="text-xs text-slate-400 mt-0.5 block">
              {transactions.filter((t) => t.type === 'credit').length} credit sales
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-700 border border-rose-100 flex items-center justify-center flex-shrink-0">
            <ArrowUpRight className="w-6 h-6" />
          </div>
        </div>

        {/* Total Repayments Collected */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              {t('history.totalRepaymentsCollected')}
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-800 mt-1 tabular-nums tracking-tight">
              {formatCurrency(totalRepayments)}
            </div>
            <span className="text-xs text-slate-400 mt-0.5 block">
              {transactions.filter((t) => t.type === 'repayment').length} payments collected
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center flex-shrink-0">
            <ArrowDownLeft className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('history.searchHistoryPlaceholder')}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filterType === 'all'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t('history.filterAll')} ({transactions.length})
            </button>
            <button
              onClick={() => setFilterType('credit')}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filterType === 'credit'
                  ? 'bg-rose-700 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t('history.filterCredit')} ({transactions.filter((t) => t.type === 'credit').length})
            </button>
            <button
              onClick={() => setFilterType('repayment')}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filterType === 'repayment'
                  ? 'bg-emerald-700 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t('history.filterRepayments')} ({transactions.filter((t) => t.type === 'repayment').length})
            </button>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 text-xs text-slate-400 font-medium">
          Showing {filtered.length} of {transactions.length} recorded entries
        </div>
      </div>

      {/* Transactions Feed */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6">
        <div className="divide-y divide-slate-100">
          {filtered.map((tx) => {
            const isCredit = tx.type === 'credit';
            return (
              <div
                key={tx.id}
                className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-50/70 rounded-xl px-2 -mx-2 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold flex-shrink-0 mt-0.5 sm:mt-0 ${
                      isCredit
                        ? 'bg-rose-50 text-rose-700 border border-rose-100'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    }`}
                  >
                    {isCredit ? (
                      <ArrowUpRight className="w-5 h-5" />
                    ) : (
                      <ArrowDownLeft className="w-5 h-5" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => {
                          setSelectedCustomerId(tx.customerId);
                          setActiveTab('customers');
                        }}
                        className="font-bold text-sm text-slate-900 hover:text-emerald-700 transition-colors text-left"
                      >
                        {tx.customerName}
                      </button>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isCredit
                            ? 'bg-rose-50 text-rose-700 border border-rose-200/60'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                        }`}
                      >
                        {isCredit
                          ? t('confirmation.creditSaleLabel')
                          : t('confirmation.repaymentLabel')}
                      </span>
                      {tx.isReversal && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-50 text-amber-800 rounded border border-amber-200/60">
                          {t('history.reversalBadge')}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 mt-1 flex items-center gap-1.5 flex-wrap">
                      <span>{formatDateTime(tx.date, true)}</span>
                      {tx.spokenPhrase && <span>• “{tx.spokenPhrase}”</span>}
                      {tx.note && <span>• {tx.note}</span>}
                    </div>
                  </div>
                </div>

                {/* Amount, Balance & Safe Undo Action */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-1 sm:gap-0 pl-13 sm:pl-0">
                  <div
                    className={`text-base sm:text-lg font-extrabold tabular-nums ${
                      isCredit ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    {isCredit ? '+' : '-'} {formatCurrency(tx.amount)}
                  </div>
                  <div className="text-[11px] text-slate-400 tabular-nums">
                    {formatCurrency(tx.previousBalance)} ➔ {formatCurrency(tx.newBalance)}
                  </div>

                  {!tx.isReversal && (
                    <button
                      onClick={() => setTxToReverse(tx)}
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-rose-700 hover:bg-rose-50 px-2 py-0.5 rounded-md transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t('history.undoReversalBtn')}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-10 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                <Receipt className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-slate-600">{t('history.noTxFound')}</p>
            </div>
          )}
        </div>
      </div>

      {/* Safe Confirmation Modal for Reversal / Undo */}
      {txToReverse && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200">
            <div className="flex items-center gap-2.5 text-rose-900 pb-3 border-b border-slate-100">
              <div className="w-8 h-8 rounded-lg bg-rose-100 flex items-center justify-center text-rose-700">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-base text-slate-900">
                {t('history.undoConfirmTitle')}
              </h3>
            </div>

            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              {t('history.undoConfirmDesc')}
            </p>

            <div className="mt-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div className="font-bold text-slate-900">{txToReverse.customerName}</div>
              <div className="text-slate-500 mt-0.5">
                {txToReverse.type === 'credit' ? 'Credit Sale' : 'Repayment'} of{' '}
                <strong className="text-slate-900 font-bold">{formatCurrency(txToReverse.amount)}</strong> on{' '}
                {formatDateTime(txToReverse.date, true)}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setTxToReverse(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                {t('history.undoCancelBtn')}
              </button>
              <button
                onClick={handleConfirmReversal}
                className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95"
              >
                {t('history.undoProceedBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
