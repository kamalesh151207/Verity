import React, { useState, useMemo } from 'react';
import { useLedger } from '../context/LedgerContext';
import { Customer } from '../types';
import { X, UserPlus, AlertCircle, Users, Check } from 'lucide-react';

interface AddCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefilledName?: string;
}

export const AddCustomerModal: React.FC<AddCustomerModalProps> = ({
  isOpen,
  onClose,
  prefilledName = ''
}) => {
  const { addQuickCustomer, setSelectedCustomerId, customers, t, formatCurrency } = useLedger();
  const [name, setName] = useState(prefilledName);
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Smart customer matching: suggest existing similar customers
  const similarExisting = useMemo(() => {
    const qName = name.trim().toLowerCase();
    const qPhone = phone.replace(/\D/g, '');

    if (!qName && qPhone.length < 4) return [];

    return customers.filter((c) => {
      const cName = c.name.toLowerCase();
      const cPhone = c.phone.replace(/\D/g, '');

      const nameMatch = qName.length >= 3 && (cName.includes(qName) || qName.includes(cName));
      const phoneMatch = qPhone.length >= 4 && cPhone.includes(qPhone);

      return nameMatch || phoneMatch;
    });
  }, [name, phone, customers]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t('addCustomerModal.nameRequiredError'));
      return;
    }

    const created = addQuickCustomer(name, phone, notes);
    setSelectedCustomerId(created.id);
    setName('');
    setPhone('');
    setNotes('');
    onClose();
  };

  const handleSelectExisting = (cust: Customer) => {
    setSelectedCustomerId(cust.id);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
    >
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-emerald-700" />
            <span>{t('addCustomerModal.addTitle')}</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label={t('common.close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 p-3 bg-rose-50 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2 border border-rose-200">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Smart Matching Alert */}
        {similarExisting.length > 0 && (
          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-950">
            <div className="flex items-center gap-1.5 font-bold mb-1.5 text-amber-900">
              <Users className="w-4 h-4" />
              <span>{t('addCustomerModal.matchingExistingAlert')}</span>
            </div>
            <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
              {similarExisting.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectExisting(c)}
                  className="w-full text-left p-2 bg-white rounded-lg border border-amber-200 hover:border-emerald-600 hover:bg-emerald-50/50 flex items-center justify-between text-xs transition-colors"
                >
                  <div>
                    <span className="font-bold text-slate-900">{c.name}</span>
                    <span className="text-slate-500 ml-2">{c.phone}</span>
                  </div>
                  <span className="font-bold text-slate-700 tabular-nums">
                    {formatCurrency(c.balance)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              {t('addCustomerModal.nameField')} *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="e.g. Ramesh Sharma"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              autoFocus
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              {t('addCustomerModal.phoneField')}
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98450 12345"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              {t('addCustomerModal.notesField')}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Near corner store, regular customer"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-xs text-slate-700 hover:bg-slate-50"
            >
              {t('addCustomerModal.cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>{t('addCustomerModal.addAccountBtn')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
