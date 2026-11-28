import React, { useState } from 'react';
import { useLedger } from '../context/LedgerContext';
import { SettingsButton } from '../components/SettingsButton';
import {
  Calendar,
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  Receipt,
  Users,
  ChevronRight,
  BadgeIndianRupee
} from 'lucide-react';

export const DailySummaryView: React.FC = () => {
  const {
    transactions,
    customers,
    t,
    formatCurrency,
    formatDateTime,
    setSelectedCustomerId,
    setActiveTab
  } = useLedger();

  const todayStr = new Date().toISOString().split('T')[0];
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = yesterdayDate.toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const dateTransactions = transactions.filter((tx) => tx.date.startsWith(selectedDate));

  const creditGiven = dateTransactions
    .filter((tx) => tx.type === 'credit')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const repaymentsCollected = dateTransactions
    .filter((tx) => tx.type === 'repayment')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const netChange = creditGiven - repaymentsCollected;
  const totalShopOutstanding = customers.reduce((sum, c) => sum + c.balance, 0);

  return (
    <div className="space-y-6 pb-6 max-w-7xl mx-auto">
      {/* Header & Date Controls */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {t('dailySummary.title')}
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            {t('dailySummary.subtitle')}
          </p>
        </div>

        {/* Date Selector & Quick Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedDate(todayStr)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedDate === todayStr
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {t('common.today')}
          </button>
          <button
            onClick={() => setSelectedDate(yesterdayStr)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedDate === yesterdayStr
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {t('common.yesterday')}
          </button>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <input
              id="summary-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none cursor-pointer"
            />
          </div>

          <SettingsButton />
        </div>
      </div>

      {/* 4 Financial Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Credit Given on Selected Date */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t('dailySummary.todayCreditGiven')}
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 tabular-nums tracking-tight">
              {formatCurrency(creditGiven)}
            </div>
            <span className="text-xs text-slate-400 mt-0.5 block">
              {dateTransactions.filter((t) => t.type === 'credit').length} credit sales
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-700 border border-rose-100 flex items-center justify-center flex-shrink-0">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        {/* Repayments Collected on Selected Date */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              {t('dailySummary.todayRepayCollected')}
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-800 mt-1 tabular-nums tracking-tight">
              {formatCurrency(repaymentsCollected)}
            </div>
            <span className="text-xs text-slate-400 mt-0.5 block">
              {dateTransactions.filter((t) => t.type === 'repayment').length} payments received
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center flex-shrink-0">
            <BadgeIndianRupee className="w-5 h-5" />
          </div>
        </div>

        {/* Net Change on Selected Date */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t('dailySummary.netChange')}
            </span>
            <div
              className={`text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums tracking-tight ${
                netChange > 0
                  ? 'text-rose-700'
                  : netChange < 0
                  ? 'text-emerald-700'
                  : 'text-slate-900'
              }`}
            >
              {netChange > 0 ? `+${formatCurrency(netChange)}` : formatCurrency(netChange)}
            </div>
            <span className="text-xs text-slate-400 mt-0.5 block">
              {netChange > 0 ? 'Credit expanded' : netChange < 0 ? 'Cash recovered' : 'Balanced'}
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-50 text-slate-700 border border-slate-200/80 flex items-center justify-center flex-shrink-0">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        {/* Current Total Kirana Outstanding */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {t('dailySummary.outstandingTotal')}
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 tabular-nums tracking-tight">
              {formatCurrency(totalShopOutstanding)}
            </div>
            <span className="text-xs text-slate-400 mt-0.5 block">
              {customers.filter((c) => c.balance > 0).length} active debtors
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center flex-shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Transactions on Selected Date */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6">
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-slate-500" />
            <h2 className="font-bold text-base text-slate-900">
              {t('dailySummary.dailyTxListTitle')} ({selectedDate})
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-medium">
            {dateTransactions.length} {t('dailySummary.txCount')}
          </span>
        </div>

        <div className="divide-y divide-slate-100 mt-1">
          {dateTransactions.map((tx) => {
            const isCredit = tx.type === 'credit';
            return (
              <div
                key={tx.id}
                className="py-3 flex items-center justify-between hover:bg-slate-50/70 rounded-xl px-2 -mx-2 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold flex-shrink-0 ${
                      isCredit
                        ? 'bg-rose-50 text-rose-700 border border-rose-100'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    }`}
                  >
                    {isCredit ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : (
                      <ArrowDownLeft className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => {
                          setSelectedCustomerId(tx.customerId);
                          setActiveTab('customers');
                        }}
                        className="font-bold text-xs sm:text-sm text-slate-900 hover:text-emerald-700 transition-colors text-left"
                      >
                        {tx.customerName}
                      </button>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          isCredit
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {isCredit
                          ? t('confirmation.creditSaleLabel')
                          : t('confirmation.repaymentLabel')}
                      </span>
                      {tx.isReversal && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-50 text-amber-800 rounded">
                          {t('history.reversalBadge')}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {formatDateTime(tx.date, true)}
                      {tx.note ? ` • ${tx.note}` : ''}
                    </p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0 ml-3">
                  <div
                    className={`text-sm sm:text-base font-extrabold tabular-nums ${
                      isCredit ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    {isCredit ? '+' : '-'} {formatCurrency(tx.amount)}
                  </div>
                  <div className="text-[11px] text-slate-400 tabular-nums">
                    {formatCurrency(tx.previousBalance)} ➔ {formatCurrency(tx.newBalance)}
                  </div>
                </div>
              </div>
            );
          })}

          {dateTransactions.length === 0 && (
            <div className="py-10 text-center space-y-1">
              <p className="text-xs font-semibold text-slate-600">{t('dailySummary.noTxOnDate')}</p>
              <p className="text-[11px] text-slate-400">
                No credit or repayment entries were recorded on {selectedDate}.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
