import React from 'react';
import { useLedger } from '../context/LedgerContext';
import { SettingsButton } from '../components/SettingsButton';
import {
  Mic,
  Plus,
  Check,
  Search,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  ArrowDownLeft,
  Users,
  Clock,
  FileText,
  BadgeIndianRupee
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const {
    customers,
    transactions,
    startVoiceSession,
    handleManualVoiceInput,
    setActiveTab,
    setSelectedCustomerId,
    setSearchQuery,
    language,
    t,
    formatCurrency,
    formatDateTime
  } = useLedger();

  // Metrics calculations
  const totalOutstanding = customers.reduce((acc, c) => acc + c.balance, 0);
  const customersWithBalances = customers.filter((c) => c.balance > 0);
  const clearedCustomers = customers.filter((c) => c.balance === 0);
  const recentTransactions = transactions.slice(0, 6);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRepayments = transactions.filter(
    (tx) => tx.type === 'repayment' && tx.date.startsWith(todayStr)
  );
  const todayCollectedAmount = todayRepayments.reduce((sum, tx) => sum + tx.amount, 0);

  const todayCredits = transactions.filter(
    (tx) => tx.type === 'credit' && tx.date.startsWith(todayStr)
  );
  const todayCreditGivenAmount = todayCredits.reduce((sum, tx) => sum + tx.amount, 0);

  // Time-aware greeting
  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? t('dashboard.greetingMorning')
      : currentHour < 17
      ? t('dashboard.greetingAfternoon')
      : t('dashboard.greetingEvening');

  // Dynamic language-specific sample phrases
  const sampleChips =
    language === 'ta-IN'
      ? [
          { label: '“சர்மாவுக்கு 240 கடன்”', phrase: 'சர்மாவுக்கு 240 ரூபாய் கடன் போடு' },
          { label: '“சர்மா 100 கொடுத்தார்”', phrase: 'சர்மா 100 ரூபாய் கொடுத்தார்' },
          { label: '“சர்மா பாக்கி எவ்வளவு?”', phrase: 'சர்மா பாக்கி எவ்வளவு' },
          { label: '“இன்று கடன் எவ்வளவு?”', phrase: 'இன்று நான் எவ்வளவு கடன் கொடுத்தேன்' }
        ]
      : language === 'hi-IN'
      ? [
          { label: '“शर्मा को 240 उधार”', phrase: 'शर्मा को 240 रुपये उधार लिखो' },
          { label: '“शर्मा ने 100 दिए”', phrase: 'शर्मा ने 100 रुपये दिए' },
          { label: '“शर्मा का कितना बाकी?”', phrase: 'शर्मा का कितना बाकी है' },
          { label: '“आज का उधार कितना?”', phrase: 'आज मैंने कितना उधार दिया' }
        ]
      : [
          { label: '“Add 240 credit to Sharma”', phrase: 'Add 240 rupees credit to Sharma' },
          { label: '“Sharma paid 100 rupees”', phrase: 'Sharma paid 100 rupees' },
          { label: '“Sharma’s balance?”', phrase: 'What is Sharma’s balance?' },
          { label: '“Today’s credit total?”', phrase: 'How much credit did I give today?' }
        ];

  return (
    <div className="space-y-4 sm:space-y-5 pb-4 max-w-7xl mx-auto">
      {/* 1. Compact Header Bar: Greeting + Live status + Date + Settings + Search */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm sm:text-base shadow-2xs border border-slate-800 flex-shrink-0">
              <span className="text-emerald-400 font-serif">V</span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate">
                  {greeting}, <span className="text-emerald-800">Kirana</span>
                </h1>
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-emerald-200/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Live</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium truncate">
                {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex-shrink-0">
            <SettingsButton />
          </div>
        </div>

        {/* Customer Search Bar in Clean Row */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder={t('customers.searchCustomerPlaceholder')}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setActiveTab('customers');
            }}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all shadow-2xs"
          />
        </div>
      </div>

      {/* 2. Primary Financial Overview: Hero Outstanding Card + Compact Secondary Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Total Outstanding Credit (HERO METRIC - High Visual Priority) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-white via-white to-rose-50/40 rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100/80">
                {t('dashboard.totalCreditMetric')}
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tabular-nums tracking-tight">
                {formatCurrency(totalOutstanding)}
              </div>
            </div>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center border border-rose-100 flex-shrink-0 shadow-2xs">
              <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium">
              <span className="font-bold text-slate-900">{customersWithBalances.length}</span> active debtor accounts
            </span>
            <button
              onClick={() => setActiveTab('customers')}
              className="text-emerald-700 hover:text-emerald-800 font-bold text-[11px] flex items-center gap-0.5 group focus:outline-none"
            >
              <span>{t('dashboard.viewAll')}</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Secondary Daily Metrics: Dense, Compact 3-Card Grid */}
        <div className="lg:col-span-7 grid grid-cols-3 gap-2 sm:gap-3">
          {/* 1. Today's Collected */}
          <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-emerald-700 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider truncate">
                  {t('dashboard.todayCollectedMetric')}
                </span>
                <BadgeIndianRupee className="w-3.5 h-3.5 flex-shrink-0 hidden sm:block" />
              </div>
              <div className="text-base sm:text-xl font-extrabold text-emerald-800 tabular-nums tracking-tight truncate">
                {formatCurrency(todayCollectedAmount)}
              </div>
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium mt-2 pt-2 border-t border-slate-100 truncate">
              {todayRepayments.length} {t('history.txCount')}
            </div>
          </div>

          {/* 2. Today's Credit Extended */}
          <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-slate-600 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider truncate">
                  Credit Given
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0 hidden sm:block text-rose-500" />
              </div>
              <div className="text-base sm:text-xl font-extrabold text-slate-900 tabular-nums tracking-tight truncate">
                {formatCurrency(todayCreditGivenAmount)}
              </div>
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium mt-2 pt-2 border-t border-slate-100 truncate">
              {todayCredits.length} sales
            </div>
          </div>

          {/* 3. Settled Customer Accounts */}
          <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-slate-600 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider truncate">
                  {t('dashboard.settledAccountsMetric')}
                </span>
                <Users className="w-3.5 h-3.5 flex-shrink-0 hidden sm:block text-blue-500" />
              </div>
              <div className="text-base sm:text-xl font-extrabold text-slate-900 tabular-nums tracking-tight truncate">
                {clearedCustomers.length} <span className="text-xs font-normal text-slate-400">/ {customers.length}</span>
              </div>
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium mt-2 pt-2 border-t border-slate-100 truncate">
              Zero balance
            </div>
          </div>
        </div>
      </div>

      {/* 3. Action Hub: Prominent Voice Action + Fast Quick Buttons (Compact & High Usability) */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5 sm:gap-4">
          {/* Main Voice Button Section */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={startVoiceSession}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white flex flex-col items-center justify-center shadow-md shadow-emerald-700/25 transition-all transform hover:scale-105 active:scale-95 flex-shrink-0 focus:outline-none focus:ring-4 focus:ring-emerald-200"
              aria-label={t('dashboard.tapToSpeak')}
            >
              <Mic className="w-6 h-6 text-white" />
              <span className="text-[9px] font-extrabold tracking-wider uppercase mt-0.5 text-emerald-100">
                {t('nav.speakBtn')}
              </span>
            </button>

            <div className="min-w-0">
              <div className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200/60 mb-0.5">
                <Sparkles className="w-3 h-3 text-emerald-600" />
                <span>{t('dashboard.heroBadge')}</span>
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight leading-snug">
                {t('dashboard.tapToSpeak')}
              </h2>
              <p className="text-[11px] text-slate-500 truncate max-w-sm">
                Natural speech or one-tap quick actions
              </p>
            </div>
          </div>

          {/* Quick Action Buttons (One-touch shortcuts) */}
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2 flex-shrink-0 w-full sm:w-auto">
            {/* Add Credit */}
            <button
              onClick={() => {
                const prompt =
                  language === 'ta-IN'
                    ? 'கடன் சேர்க்க'
                    : language === 'hi-IN'
                    ? 'उधार जोड़ें'
                    : 'Add credit';
                handleManualVoiceInput(prompt);
              }}
              className="p-2 sm:px-3 sm:py-2.5 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-900 font-bold text-[11px] flex flex-col sm:flex-row items-center justify-center gap-1 transition-all active:scale-95 shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5 text-rose-700 flex-shrink-0" />
              <span className="truncate">{t('dashboard.addCreditQuick')}</span>
            </button>

            {/* Record Repayment */}
            <button
              onClick={() => {
                const prompt =
                  language === 'ta-IN'
                    ? 'வரவு வைக்க'
                    : language === 'hi-IN'
                    ? 'जमा दर्ज करें'
                    : 'Record repayment';
                handleManualVoiceInput(prompt);
              }}
              className="p-2 sm:px-3 sm:py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-900 font-bold text-[11px] flex flex-col sm:flex-row items-center justify-center gap-1 transition-all active:scale-95 shadow-2xs"
            >
              <Check className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
              <span className="truncate">{t('dashboard.recordRepaymentQuick')}</span>
            </button>

            {/* Find Customer */}
            <button
              onClick={() => setActiveTab('customers')}
              className="p-2 sm:px-3 sm:py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-[11px] flex flex-col sm:flex-row items-center justify-center gap-1 transition-all active:scale-95 shadow-2xs"
            >
              <Search className="w-3.5 h-3.5 text-slate-600 flex-shrink-0" />
              <span className="truncate">{t('dashboard.findCustomerQuick')}</span>
            </button>
          </div>
        </div>

        {/* Suggested Spoken Phrases Chips (Single tap to speak or test) */}
        <div className="mt-3 pt-3 border-t border-slate-100">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            {t('dashboard.quickChipsTitle')}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {sampleChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleManualVoiceInput(chip.phrase)}
                className="text-[11px] font-medium bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
              >
                <span className="text-emerald-700 text-xs">🎤</span>
                <span>{chip.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Two-Column Task Grid: Recent Transactions & Highest Balances */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Left Column: Recent Transactions Stream (Span 2) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 sm:p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <h2 className="font-bold text-xs sm:text-sm text-slate-900">
                {t('dashboard.recentTxTitle')}
              </h2>
            </div>
            <button
              onClick={() => setActiveTab('history')}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-0.5 group focus:outline-none"
            >
              <span>{t('dashboard.viewAll')}</span>
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 mt-1">
            {recentTransactions.map((tx) => {
              const isCredit = tx.type === 'credit';
              return (
                <div
                  key={tx.id}
                  className="py-2.5 flex items-center justify-between hover:bg-slate-50/70 rounded-xl px-2 -mx-2 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold flex-shrink-0 ${
                        isCredit
                          ? 'bg-rose-50 text-rose-700 border border-rose-100'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      }`}
                    >
                      {isCredit ? (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-xs text-slate-900 truncate">
                          {tx.customerName}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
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
                          <span className="text-[9px] font-bold px-1.5 py-0.2 bg-amber-50 text-amber-800 rounded border border-amber-200/60">
                            {t('history.reversalBadge')}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                        {formatDateTime(tx.date, true)}
                        {tx.note ? ` • ${tx.note}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0 ml-3">
                    <div
                      className={`text-xs sm:text-sm font-extrabold tabular-nums ${
                        isCredit ? 'text-rose-700' : 'text-emerald-700'
                      }`}
                    >
                      {isCredit ? '+' : '-'} {formatCurrency(tx.amount)}
                    </div>
                    <div className="text-[10px] text-slate-400 tabular-nums">
                      {t('common.balance')}: {formatCurrency(tx.newBalance)}
                    </div>
                  </div>
                </div>
              );
            })}

            {recentTransactions.length === 0 && (
              <div className="py-6 text-center">
                <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-1.5">
                  <FileText className="w-4 h-4" />
                </div>
                <p className="text-xs font-semibold text-slate-600">{t('dashboard.noRecentTx')}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Tap 'Speak' to record your first credit or repayment entry.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Highest Balances (Top Debtors) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="font-bold text-xs sm:text-sm text-slate-900">
                {t('dashboard.topDebtorsTitle')}
              </h2>
              <button
                onClick={() => setActiveTab('customers')}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-0.5 group focus:outline-none"
              >
                <span>{t('dashboard.seeAll')}</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            <div className="space-y-2 mt-2.5">
              {customers
                .slice()
                .filter((c) => c.balance > 0)
                .sort((a, b) => b.balance - a.balance)
                .slice(0, 5)
                .map((customer) => (
                  <button
                    key={customer.id}
                    onClick={() => {
                      setSelectedCustomerId(customer.id);
                      setActiveTab('customers');
                    }}
                    className="w-full text-left p-2 rounded-xl border border-slate-100 hover:border-slate-300 hover:bg-slate-50/80 flex items-center justify-between transition-all group"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs flex-shrink-0 group-hover:bg-emerald-100 group-hover:text-emerald-800 transition-colors">
                        {customer.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-900 truncate">
                          {customer.name}
                        </div>
                        <div className="text-[10px] text-slate-400">{customer.phone}</div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2">
                      <div className="text-xs font-extrabold text-rose-700 tabular-nums">
                        {formatCurrency(customer.balance)}
                      </div>
                      <span className="text-[9px] text-emerald-700 font-semibold group-hover:underline">
                        View
                      </span>
                    </div>
                  </button>
                ))}

              {customers.filter((c) => c.balance > 0).length === 0 && (
                <div className="py-6 text-center text-xs text-emerald-700 font-semibold">
                  {t('dashboard.noTopDebtors')}
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 text-center">
            <button
              onClick={() => setActiveTab('customers')}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 group focus:outline-none"
            >
              <span>Manage all {customers.length} customer accounts</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
