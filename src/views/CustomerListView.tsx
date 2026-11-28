import React, { useState } from 'react';
import { useLedger } from '../context/LedgerContext';
import { CustomerDetailView } from './CustomerDetailView';
import { AddCustomerModal } from '../components/AddCustomerModal';
import { SettingsButton } from '../components/SettingsButton';
import {
  Search,
  UserPlus,
  Plus,
  Check,
  ChevronRight,
  AlertCircle,
  Users,
  Send,
  ArrowUpRight,
  ArrowDownLeft,
  Phone
} from 'lucide-react';

export const CustomerListView: React.FC = () => {
  const {
    customers,
    selectedCustomerId,
    setSelectedCustomerId,
    searchQuery,
    setSearchQuery,
    handleManualVoiceInput,
    t,
    formatCurrency,
    language
  } = useLedger();

  const [filter, setFilter] = useState<'all' | 'balance' | 'cleared'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // If a customer is selected, render their account detail screen
  if (selectedCustomerId) {
    return <CustomerDetailView customerId={selectedCustomerId} />;
  }

  // Filtered customer list
  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery);

    if (!matchesSearch) return false;

    if (filter === 'balance') return c.balance > 0;
    if (filter === 'cleared') return c.balance === 0;
    return true;
  });

  const totalOutstanding = customers.reduce((sum, c) => sum + c.balance, 0);
  const debtorsCount = customers.filter((c) => c.balance > 0).length;

  return (
    <div className="space-y-6 pb-6 max-w-7xl mx-auto">
      {/* Top Header Bar */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {t('customers.pageTitle')}
            </h1>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
              {customers.length} total
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            {t('customers.pageSubtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-xs transition-all active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t('customers.addCustomerBtn')}</span>
          </button>
          <SettingsButton />
        </div>
      </div>

      {/* Summary Metrics & Search/Filters Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('customers.searchCustomerPlaceholder')}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filter === 'all'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t('customers.filterAll')} ({customers.length})
            </button>
            <button
              onClick={() => setFilter('balance')}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filter === 'balance'
                  ? 'bg-rose-700 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t('customers.filterOwesCredit')} ({debtorsCount})
            </button>
            <button
              onClick={() => setFilter('cleared')}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filter === 'cleared'
                  ? 'bg-emerald-700 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t('customers.filterCleared')} ({customers.length - debtorsCount})
            </button>
          </div>
        </div>

        {/* Financial Stat Sub-strip */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>
            Showing {filteredCustomers.length} of {customers.length} accounts
          </span>
          <span>
            Total Owed: <strong className="text-slate-900 font-bold tabular-nums">{formatCurrency(totalOutstanding)}</strong>
          </span>
        </div>
      </div>

      {/* Customers List Grid (1 col on mobile, 2 on tablet, 3 on desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredCustomers.map((customer) => {
          const owesCredit = customer.balance > 0;
          return (
            <div
              key={customer.id}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:border-slate-300 p-4 flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-sm flex-shrink-0">
                      {customer.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-bold text-sm text-slate-900 truncate">
                        {customer.name}
                      </h2>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{customer.phone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                      owesCredit
                        ? 'bg-rose-50 text-rose-700 border border-rose-200/70'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200/70'
                    }`}
                  >
                    {owesCredit
                      ? t('customers.owesMoneyBadge')
                      : t('customers.settledBadge')}
                  </span>
                </div>

                {/* Balance Display */}
                <div className="mt-3.5 p-3 rounded-xl bg-slate-50/70 border border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-medium">
                    {t('customers.outstandingCreditLabel')}
                  </span>
                  <span
                    className={`text-base font-extrabold tabular-nums ${
                      owesCredit ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    {formatCurrency(customer.balance)}
                  </span>
                </div>
              </div>

              {/* Quick Actions Footer */}
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {/* + Credit Shortcut */}
                  <button
                    onClick={() => {
                      const prompt =
                        language === 'ta-IN'
                          ? `${customer.name} கணக்கில் 100 ரூபாய் கடன்`
                          : language === 'hi-IN'
                          ? `${customer.name} को 100 रुपये उधार`
                          : `Add 100 rupees credit to ${customer.name}`;
                      handleManualVoiceInput(prompt);
                    }}
                    className="p-1.5 px-2.5 rounded-lg border border-rose-200 bg-rose-50/60 hover:bg-rose-100/70 text-rose-800 text-[11px] font-bold flex items-center gap-1 transition-colors"
                    title="Quick add credit"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Credit</span>
                  </button>

                  {/* - Repayment Shortcut */}
                  <button
                    onClick={() => {
                      const prompt =
                        language === 'ta-IN'
                          ? `${customer.name} 100 ரூபாய் கொடுத்தார்`
                          : language === 'hi-IN'
                          ? `${customer.name} ने 100 रुपये दिए`
                          : `${customer.name} paid 100 rupees`;
                      handleManualVoiceInput(prompt);
                    }}
                    className="p-1.5 px-2.5 rounded-lg border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100/70 text-emerald-800 text-[11px] font-bold flex items-center gap-1 transition-colors"
                    title="Quick record repayment"
                  >
                    <Check className="w-3 h-3" />
                    <span>Pay</span>
                  </button>
                </div>

                {/* View Ledger */}
                <button
                  onClick={() => setSelectedCustomerId(customer.id)}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-0.5"
                >
                  <span>{t('customers.viewLedgerBtn')}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredCustomers.length === 0 && (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200/90 shadow-xs max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">
            {t('customers.noCustomersFound')}
          </h2>
          <p className="text-xs text-slate-500">
            {t('customers.noCustomersFoundSub')}
          </p>
          {searchQuery && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800 shadow-2xs"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{t('customers.addCustomerWithName', { name: searchQuery })}</span>
            </button>
          )}
        </div>
      )}

      {/* Add Customer Modal */}
      <AddCustomerModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        prefilledName={searchQuery}
      />
    </div>
  );
};
