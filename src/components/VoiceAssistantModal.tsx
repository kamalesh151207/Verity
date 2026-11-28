import React, { useState, useEffect, useRef } from 'react';
import { useLedger } from '../context/LedgerContext';
import { TransactionConfirmationCard } from './TransactionConfirmationCard';
import { AccountAnswerCard } from './AccountAnswerCard';
import {
  Mic,
  MicOff,
  X,
  Volume2,
  HelpCircle,
  AlertTriangle,
  Send,
  Sparkles,
  RotateCcw,
  Plus,
  Info,
  Check,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';

export const VoiceAssistantModal: React.FC = () => {
  const {
    voiceModalOpen,
    setVoiceModalOpen,
    isListening,
    isSpeaking,
    voiceState,
    interimTranscript,
    finalTranscript,
    parsedCommand,
    pendingTransaction,
    accountAnswer,
    startVoiceSession,
    stopVoiceSession,
    handleManualVoiceInput,
    selectDisambiguatedCustomer,
    supplyMissingValue,
    addQuickCustomer,
    customers,
    language,
    isSpeechRecognitionSupported,
    hasVoiceForCurrentLanguage,
    replayLastSpoken,
    stopSpeaking,
    t,
    formatCurrency
  } = useLedger();

  const [textInput, setTextInput] = useState('');
  const [missingAmountInput, setMissingAmountInput] = useState('');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [showAddCustomerInline, setShowAddCustomerInline] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (voiceModalOpen && !isListening && inputRef.current) {
      inputRef.current.focus();
    }
  }, [voiceModalOpen, isListening]);

  if (!voiceModalOpen) return null;

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    handleManualVoiceInput(textInput.trim());
    setTextInput('');
  };

  const sampleChips =
    language === 'ta-IN'
      ? [
          'சர்மாவுக்கு 240 ரூபாய் கடன் போடு',
          'சர்மா 100 ரூபாய் கொடுத்தார்',
          'சர்மா பாக்கி எவ்வளவு',
          'இன்று நான் எவ்வளவு கடன் கொடுத்தேன்'
        ]
      : language === 'hi-IN'
      ? [
          'शर्मा को 240 रुपये उधार लिखो',
          'शर्मा ने 100 रुपये दिए',
          'शर्मा का कितना बाकी है',
          'आज मैंने कितना उधार दिया'
        ]
      : [
          'Add 240 rupees credit to Sharma',
          'Sharma paid 100 rupees',
          'What is Sharma’s balance?',
          'How much credit did I give today?'
        ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in"
    >
      <div className="bg-white rounded-t-3xl sm:rounded-2xl max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-xl border border-slate-200/90 flex flex-col">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-white rounded-t-3xl sm:rounded-t-2xl sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold">
              <Mic className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 id="voice-modal-title" className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                {t('voiceModal.assistantTitle')}
              </h2>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <span className="font-semibold text-emerald-800">
                  {language === 'hi-IN' ? 'हिन्दी (Hindi)' : language === 'ta-IN' ? 'தமிழ் (Tamil)' : 'English (India)'}
                </span>
                {isSpeaking && (
                  <span className="flex items-center gap-1 text-emerald-700 font-semibold animate-pulse">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{t('voiceModal.speakingStatus')}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {isSpeaking ? (
              <button
                onClick={stopSpeaking}
                className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                title={t('voiceModal.stopSpeakingBtn')}
              >
                <MicOff className="w-3.5 h-3.5 text-rose-600" />
                <span>{t('voiceModal.stopSpeakingBtn')}</span>
              </button>
            ) : (
              <button
                onClick={replayLastSpoken}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                title={t('voiceModal.replayBtn')}
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
                <span className="hidden sm:inline">{t('voiceModal.replayBtn')}</span>
              </button>
            )}

            <button
              onClick={() => {
                stopSpeaking();
                stopVoiceSession();
                setVoiceModalOpen(false);
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label={t('common.close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 space-y-4">
          {/* A. If a transaction confirmation is pending */}
          {pendingTransaction && <TransactionConfirmationCard />}

          {/* B. If answering an account query */}
          {accountAnswer && !pendingTransaction && <AccountAnswerCard />}

          {/* C. Ambiguous Customer Selection (Disambiguation) */}
          {voiceState === 'disambiguating' && parsedCommand?.ambiguousCustomers && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 sm:p-5">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm mb-1">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>{t('voiceModal.ambiguousTitle')}</span>
              </div>
              <p className="text-xs text-amber-800 mb-3">
                {t('voiceModal.ambiguousDesc')}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {parsedCommand.ambiguousCustomers.map((cust) => (
                  <button
                    key={cust.id}
                    onClick={() => selectDisambiguatedCustomer(cust)}
                    className="p-3 bg-white hover:bg-amber-100/50 border border-amber-200 rounded-xl text-left transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-xs text-slate-900">{cust.name}</div>
                      <div className="text-[11px] text-slate-500">{cust.phone}</div>
                    </div>
                    <span className="text-xs font-bold text-slate-700 tabular-nums">
                      {formatCurrency(cust.balance)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* D. Missing Fields Prompting */}
          {voiceState === 'prompting_missing' && parsedCommand && (
            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <Info className="w-4 h-4 text-emerald-700" />
                <span>{parsedCommand.explanation}</span>
              </div>

              {/* Missing Amount: Quick Selection Chips */}
              {parsedCommand.missingFields.includes('amount') && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600">
                    {t('voiceModal.selectQuickAmount')}:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[50, 100, 200, 240, 500, 1000].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => supplyMissingValue('amount', amt)}
                        className="px-3.5 py-1.5 bg-white border border-slate-300 hover:border-emerald-600 hover:bg-emerald-50 text-slate-900 rounded-lg text-xs font-bold transition-all shadow-2xs"
                      >
                        ₹{amt}
                      </button>
                    ))}
                  </div>

                  {/* Custom Number Input */}
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="number"
                      value={missingAmountInput}
                      onChange={(e) => setMissingAmountInput(e.target.value)}
                      placeholder="Or enter amount (₹)"
                      className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 w-44"
                    />
                    <button
                      onClick={() => {
                        const val = parseFloat(missingAmountInput);
                        if (!isNaN(val) && val > 0) {
                          supplyMissingValue('amount', val);
                          setMissingAmountInput('');
                        }
                      }}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold"
                    >
                      {t('voiceModal.setAmountBtn')}
                    </button>
                  </div>
                </div>
              )}

              {/* Missing Transaction Type */}
              {parsedCommand.missingFields.includes('transactionType') && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600">
                    {t('voiceModal.isCreditOrRepay')}
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => supplyMissingValue('transactionType', 'credit')}
                      className="p-3 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-900 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <ArrowUpRight className="w-4 h-4 text-rose-700" />
                      <span>{t('voiceModal.creditBtn')}</span>
                    </button>
                    <button
                      onClick={() => supplyMissingValue('transactionType', 'repayment')}
                      className="p-3 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-900 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <ArrowDownLeft className="w-4 h-4 text-emerald-700" />
                      <span>{t('voiceModal.repayBtn')}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Missing Customer */}
              {parsedCommand.missingFields.includes('customer') && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600">
                    {t('voiceModal.selectCustomerPrompt')}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                    {customers.slice(0, 6).map((c) => (
                      <button
                        key={c.id}
                        onClick={() => supplyMissingValue('customer', c)}
                        className="p-2.5 bg-white border border-slate-200 hover:border-emerald-600 rounded-lg text-left text-xs font-bold text-slate-800 truncate"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>

                  {/* Add Customer Inline */}
                  {!showAddCustomerInline ? (
                    <button
                      onClick={() => setShowAddCustomerInline(true)}
                      className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1 pt-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t('voiceModal.addNewCustomerPrompt')}</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="text"
                        value={newCustomerName}
                        onChange={(e) => setNewCustomerName(e.target.value)}
                        placeholder="Customer name"
                        className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 flex-1"
                      >
                      </input>
                      <button
                        onClick={() => {
                          if (newCustomerName.trim()) {
                            const newCust = addQuickCustomer(newCustomerName.trim(), '');
                            supplyMissingValue('customer', newCust);
                            setNewCustomerName('');
                            setShowAddCustomerInline(false);
                          }
                        }}
                        className="px-3 py-1.5 bg-emerald-700 text-white rounded-lg text-xs font-bold"
                      >
                        {t('voiceModal.addAndSelectBtn')}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* E. Microphone Listening & Transcript Display */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 text-center relative overflow-hidden">
            <div className="flex flex-col items-center justify-center">
              {isListening ? (
                <>
                  <div className="relative mb-3">
                    <div className="w-16 h-16 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg animate-pulse">
                      <Mic className="w-8 h-8 text-white" />
                    </div>
                    <div className="absolute inset-0 rounded-full border-4 border-emerald-400 animate-ping pointer-events-none opacity-30"></div>
                  </div>
                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                    {t('voiceModal.statusListening')}
                  </span>
                  <p className="text-sm font-semibold text-slate-800 mt-2 min-h-[1.5rem]">
                    {interimTranscript || finalTranscript || t('voiceModal.listeningPlaceholder')}
                  </p>
                  <button
                    onClick={stopVoiceSession}
                    className="mt-3 px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition-colors shadow-2xs"
                  >
                    {t('voiceModal.stopListening')}
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={startVoiceSession}
                    className="w-14 h-14 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white flex items-center justify-center shadow-md mb-2 transition-all active:scale-95"
                    aria-label={t('voiceModal.tryAgain')}
                  >
                    <Mic className="w-7 h-7 text-white" />
                  </button>
                  <span className="text-xs font-bold text-slate-700">
                    {finalTranscript ? t('voiceModal.recognizedWords') : t('voiceModal.tryAgain')}
                  </span>
                  {finalTranscript && (
                    <p className="text-xs font-bold text-slate-900 mt-1 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                      “{finalTranscript}”
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* F. Fast Text-Entry Fallback */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">
                {t('voiceModal.fallbackLabel')}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                {t('voiceModal.fallbackDesc')}
              </span>
            </div>

            <form onSubmit={handleTextSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={t('voiceModal.fallbackPlaceholder')}
                className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={!textInput.trim()}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all active:scale-95"
              >
                <span>{t('voiceModal.processBtn')}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Quick Sample Prompts */}
            <div className="pt-2 border-t border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                {t('voiceModal.samplePromptsTitle')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {sampleChips.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleManualVoiceInput(chip)}
                    className="text-[11px] font-medium bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg transition-colors text-left"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
