import React, { useState } from 'react';
import { useLedger } from '../context/LedgerContext';
import { SettingsButton } from '../components/SettingsButton';
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownLeft,
  Phone,
  Send,
  Share2,
  Copy,
  Check,
  X,
  Volume2,
  VolumeX,
  Receipt,
  RotateCcw
} from 'lucide-react';

interface CustomerDetailViewProps {
  customerId: string;
}

export const CustomerDetailView: React.FC<CustomerDetailViewProps> = ({ customerId }) => {
  const {
    customers,
    transactions,
    setSelectedCustomerId,
    handleManualVoiceInput,
    t,
    formatCurrency,
    formatDateTime,
    language,
    speakText,
    stopSpeaking,
    isSpeaking
  } = useLedger();

  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const customer = customers.find((c) => c.id === customerId);

  if (!customer) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
        <p className="text-slate-600 font-bold">{t('answers.customerNotFoundAnswer')}</p>
        <button
          onClick={() => setSelectedCustomerId(null)}
          className="mt-4 px-4 py-2 bg-emerald-700 text-white text-xs font-bold rounded-xl"
        >
          {t('customerDetail.backToCustomers')}
        </button>
      </div>
    );
  }

  const customerTransactions = transactions.filter((tx) => tx.customerId === customer.id);

  // Polite reminder message template based on active language
  const defaultReminderText =
    language === 'ta-IN'
      ? `வணக்கம் ${customer.name}, உங்கள் கிரானா கடைக் கணக்கில் பாக்கி ₹${customer.balance} உள்ளது. தயவுசெய்து செலுத்தவும். நன்றி!`
      : language === 'hi-IN'
      ? `नमस्ते ${customer.name} जी, आपकी किराना दुकान के खाते में ₹${customer.balance} का बकाया है। कृपया समय पर भुगतान करें। धन्यवाद!`
      : `Hello ${customer.name}, your Kirana store credit balance is ₹${customer.balance}. Kindly clear this balance at your convenience. Thank you!`;

  const [reminderText, setReminderText] = useState(defaultReminderText);

  const handleCopy = () => {
    navigator.clipboard.writeText(reminderText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    const encoded = encodeURIComponent(reminderText);
    const cleanPhone = customer.phone.replace(/\D/g, '');
    const waUrl = cleanPhone.length >= 10
      ? `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : '91' + cleanPhone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6 pb-6 max-w-5xl mx-auto">
      {/* Top Back Navigation Bar with Standalone Settings Button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setSelectedCustomerId(null)}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('customerDetail.backToCustomers')}</span>
        </button>
        <SettingsButton />
      </div>

      {/* Customer Profile Card */}
      <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-xl border border-slate-200">
              {customer.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {customer.name}
                </h1>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    customer.balance > 0
                      ? 'bg-rose-50 text-rose-700 border border-rose-200/70'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200/70'
                  }`}
                >
                  {customer.balance > 0
                    ? t('customerDetail.creditActiveBadge')
                    : t('customerDetail.settledBadge')}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                <Phone className="w-3.5 h-3.5" />
                <span>{customer.phone || 'No phone recorded'}</span>
                {customer.notes && <span>• {customer.notes}</span>}
              </div>
            </div>
          </div>

          {/* Current Balance Display */}
          <div className="text-left sm:text-right bg-slate-50 p-3 sm:p-0 rounded-xl sm:bg-transparent w-full sm:w-auto">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {t('customerDetail.currentBalanceLabel')}
            </span>
            <div
              className={`text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight mt-0.5 ${
                customer.balance > 0 ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              {formatCurrency(customer.balance)}
            </div>
          </div>
        </div>

        {/* Action Buttons Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Add Credit */}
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
            className="p-3 bg-rose-50/70 border border-rose-200 hover:bg-rose-100 text-rose-900 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-2xs"
          >
            <ArrowUpRight className="w-4 h-4 text-rose-700" />
            <span>{t('customerDetail.recordCreditBtn')}</span>
          </button>

          {/* Record Repayment */}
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
            className="p-3 bg-emerald-50/70 border border-emerald-200 hover:bg-emerald-100 text-emerald-900 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-2xs"
          >
            <ArrowDownLeft className="w-4 h-4 text-emerald-700" />
            <span>{t('customerDetail.recordRepaymentBtn')}</span>
          </button>

          {/* Share Payment Reminder */}
          <button
            onClick={() => {
              setReminderText(defaultReminderText);
              setReminderModalOpen(true);
            }}
            disabled={customer.balance === 0}
            className="p-3 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-800 disabled:opacity-40 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-2xs"
          >
            <Share2 className="w-4 h-4 text-slate-600" />
            <span>{t('customerDetail.sendReminderBtn')}</span>
          </button>
        </div>
      </div>

      {/* Customer Ledger Transaction History */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6">
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-slate-500" />
            <h2 className="font-bold text-base text-slate-900">
              {t('customerDetail.ledgerTitle')}
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-medium">
            {customerTransactions.length} {t('customerDetail.entriesCount')}
          </span>
        </div>

        <div className="divide-y divide-slate-100 mt-2">
          {customerTransactions.map((tx) => {
            const isCredit = tx.type === 'credit';
            return (
              <div
                key={tx.id}
                className="py-3.5 flex items-center justify-between hover:bg-slate-50/60 rounded-xl px-2 -mx-2 transition-colors"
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
                      <span className="font-bold text-xs sm:text-sm text-slate-900">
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
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {formatDateTime(tx.date, true)}
                      {tx.spokenPhrase ? ` • “${tx.spokenPhrase}”` : ''}
                      {tx.note ? ` • ${tx.note}` : ''}
                    </div>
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

          {customerTransactions.length === 0 && (
            <div className="py-8 text-center text-xs text-slate-400 font-medium">
              {t('customerDetail.noTxYet')}
            </div>
          )}
        </div>
      </div>

      {/* Payment Reminder Modal */}
      {reminderModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-emerald-700" />
                <span>{t('customerDetail.reminderModalTitle')}</span>
              </h3>
              <button
                onClick={() => {
                  stopSpeaking();
                  setReminderModalOpen(false);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 mt-2">
              {t('customerDetail.reminderModalDesc')}
            </p>

            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                {t('customerDetail.reminderTextLabel')}
              </label>
              <textarea
                value={reminderText}
                onChange={(e) => setReminderText(e.target.value)}
                rows={3}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs sm:text-sm font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            {/* Audio Voice Preview Controls */}
            <div className="mt-3 flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
              <span className="text-[11px] font-semibold text-slate-600">
                Spoken Reminder Audio ({language})
              </span>
              {isSpeaking ? (
                <button
                  onClick={stopSpeaking}
                  className="px-2.5 py-1 bg-rose-100 text-rose-800 hover:bg-rose-200 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                >
                  <VolumeX className="w-3.5 h-3.5 text-rose-700" />
                  <span>Stop Speaking</span>
                </button>
              ) : (
                <button
                  onClick={() => speakText(reminderText)}
                  className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5 text-slate-600" />
                  <span>{t('customerDetail.listenReminderBtn')}</span>
                </button>
              )}
            </div>

            {/* Share / Copy Action Buttons */}
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                onClick={handleCopy}
                className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : t('customerDetail.copyReminderBtn')}</span>
              </button>

              <button
                onClick={handleShareWhatsApp}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t('customerDetail.shareWhatsAppBtn')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
