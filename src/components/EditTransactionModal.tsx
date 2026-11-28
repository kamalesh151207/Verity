import React, { useState } from 'react';
import { useLedger } from '../context/LedgerContext';
import { TransactionType } from '../types';
import { X, Check, ArrowUpRight, ArrowDownLeft, AlertCircle } from 'lucide-react';

export const EditTransactionModal: React.FC = () => {
  const {
    editModalOpen,
    setEditModalOpen,
    pendingTransaction,
    updatePendingDraft,
    customers,
    t,
    formatCurrency
  } = useLedger();

  if (!editModalOpen || !pendingTransaction) return null;

  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    pendingTransaction.customer.id
  );
  const [amountStr, setAmountStr] = useState<string>(
    pendingTransaction.amount.toString()
  );
  const [type, setType] = useState<TransactionType>(pendingTransaction.type);
  const [error, setError] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amountStr);

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError(t('editModal.validAmountError'));
      return;
    }

    const matchedCustomer = customers.find((c) => c.id === selectedCustomerId);
    if (!matchedCustomer) {
      setError(t('editModal.selectCustomerError'));
      return;
    }

    updatePendingDraft(matchedCustomer, parsedAmount, type);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
    >
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 id="edit-modal-title" className="text-base font-bold text-slate-900">
            {t('editModal.editTitle')}
          </h3>
          <button
            onClick={() => setEditModalOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label={t('common.close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-500 mt-2">
          {t('editModal.editSubtitle')}
        </p>

        {error && (
          <div className="mt-3 p-3 bg-rose-50 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2 border border-rose-200">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          {/* Customer Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              {t('editModal.customerField')}
            </label>
            <select
              value={selectedCustomerId}
              onChange={(e) => {
                setSelectedCustomerId(e.target.value);
                setError(null);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs sm:text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone}) — {t('common.balance')}: {formatCurrency(c.balance)}
                </option>
              ))}
            </select>
          </div>

          {/* Transaction Type Radio Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              {t('editModal.txTypeField')}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType('credit')}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-bold text-xs sm:text-sm transition-all ${
                  type === 'credit'
                    ? 'border-rose-600 bg-rose-50 text-rose-900 shadow-xs ring-1 ring-rose-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ArrowUpRight className="w-4 h-4 text-rose-600" />
                <span>{t('editModal.creditOption')}</span>
              </button>

              <button
                type="button"
                onClick={() => setType('repayment')}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-bold text-xs sm:text-sm transition-all ${
                  type === 'repayment'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 shadow-xs ring-1 ring-emerald-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
                <span>{t('editModal.repaymentOption')}</span>
              </button>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              {t('editModal.amountField')}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-base">
                ₹
              </span>
              <input
                type="number"
                min="1"
                step="any"
                value={amountStr}
                onChange={(e) => {
                  setAmountStr(e.target.value);
                  setError(null);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2.5 text-base font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="240"
                required
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-xs text-slate-700 hover:bg-slate-50"
            >
              {t('editModal.cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>{t('editModal.updateReview')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
