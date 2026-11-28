import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Customer,
  Transaction,
  SupportedLanguage,
  ParsedVoiceCommand,
  VoiceState,
  TransactionType,
  NavigationTab
} from '../types';
import {
  loadStoredCustomers,
  saveStoredCustomers,
  loadStoredTransactions,
  saveStoredTransactions,
  loadStoredLanguage,
  saveStoredLanguage,
  resetLedgerData
} from '../data/sampleData';
import { voiceRecognition } from '../services/voice/speechRecognition';
import { voiceSynthesis } from '../services/voice/speechSynthesis';
import { parseVoiceCommand } from '../services/voice/parser';
import { t as translate, formatCurrency, formatDateTime } from '../i18n';

interface PendingTransactionDraft {
  customer: Customer;
  amount: number;
  type: TransactionType;
  spokenPhrase?: string;
}

interface AccountAnswer {
  title: string;
  text: string;
  customer?: Customer;
  transactions?: Transaction[];
}

interface LedgerContextType {
  customers: Customer[];
  transactions: Transaction[];
  language: SupportedLanguage;
  activeTab: NavigationTab;
  selectedCustomerId: string | null;
  searchQuery: string;
  isListening: boolean;
  isSpeaking: boolean;
  voiceModalOpen: boolean;
  voiceState: VoiceState;
  interimTranscript: string;
  finalTranscript: string;
  parsedCommand: ParsedVoiceCommand | null;
  pendingTransaction: PendingTransactionDraft | null;
  editModalOpen: boolean;
  accountAnswer: AccountAnswer | null;
  toastMessage: { type: 'success' | 'error' | 'info'; text: string } | null;
  isSpeechRecognitionSupported: boolean;
  isSpeechSynthesisSupported: boolean;
  hasVoiceForCurrentLanguage: boolean;
  audioFeedbackEnabled: boolean;
  isSaving: boolean;
  isOnline: boolean;
  canInstallPwa: boolean;

  // I18n helper
  t: (keyPath: string, params?: Record<string, string | number>) => string;
  formatCurrency: (amount: number) => string;
  formatDateTime: (isoDateStr: string, includeTime?: boolean) => string;

  // Actions
  setLanguage: (lang: SupportedLanguage) => void;
  setActiveTab: (tab: NavigationTab) => void;
  setSelectedCustomerId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setVoiceModalOpen: (open: boolean) => void;
  setEditModalOpen: (open: boolean) => void;
  toggleAudioFeedback: () => void;
  startVoiceSession: () => void;
  stopVoiceSession: () => void;
  handleManualVoiceInput: (text: string) => void;
  confirmPendingTransaction: () => void;
  cancelPendingTransaction: () => void;
  updatePendingDraft: (customer: Customer, amount: number, type: TransactionType) => void;
  selectDisambiguatedCustomer: (customer: Customer) => void;
  supplyMissingValue: (field: 'customer' | 'amount' | 'transactionType', value: any) => void;
  addQuickCustomer: (name: string, phone: string, notes?: string) => Customer;
  undoTransaction: (transactionId: string) => boolean;
  exportToCsv: () => void;
  exportBackupJson: () => void;
  importBackupJson: (jsonString: string) => boolean;
  resetAllData: () => void;
  clearToast: () => void;
  speakText: (text: string, lang?: SupportedLanguage, onEnd?: () => void) => void;
  replayLastSpoken: () => void;
  stopSpeaking: () => void;
  promptInstallPwa: () => void;
}

const getInitialNavFromHash = (): { tab: NavigationTab; customerId: string | null } => {
  if (typeof window === 'undefined') return { tab: 'dashboard', customerId: null };
  const rawHash = window.location.hash.replace(/^#\/?/, '');
  if (!rawHash) return { tab: 'dashboard', customerId: null };

  if (rawHash.startsWith('customers/')) {
    const custId = rawHash.replace('customers/', '');
    return { tab: 'customers', customerId: custId || null };
  }
  if (rawHash === 'customers') return { tab: 'customers', customerId: null };
  if (rawHash === 'history' || rawHash === 'transactions') return { tab: 'history', customerId: null };
  if (rawHash === 'summary' || rawHash === 'reports') return { tab: 'summary', customerId: null };
  if (rawHash === 'settings' || rawHash === 'backup') return { tab: 'settings', customerId: null };
  return { tab: 'dashboard', customerId: null };
};

const LedgerContext = createContext<LedgerContextType | undefined>(undefined);

export const LedgerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customers, setCustomers] = useState<Customer[]>(loadStoredCustomers);
  const [transactions, setTransactions] = useState<Transaction[]>(loadStoredTransactions);
  const [language, setLanguageState] = useState<SupportedLanguage>(loadStoredLanguage);
  
  const initialNav = getInitialNavFromHash();
  const [activeTab, setActiveTabState] = useState<NavigationTab>(initialNav.tab);
  const [selectedCustomerId, setSelectedCustomerIdState] = useState<string | null>(initialNav.customerId);
  const [searchQuery, setSearchQuery] = useState('');

  const setActiveTab = (tab: NavigationTab) => {
    setActiveTabState(tab);
    if (tab !== 'customers') {
      setSelectedCustomerIdState(null);
    }
    if (typeof window !== 'undefined') {
      const targetHash = tab === 'dashboard' ? '' : `#${tab}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState({ tab, customerId: null }, '', targetHash || window.location.pathname);
      }
    }
  };

  const setSelectedCustomerId = (id: string | null) => {
    setSelectedCustomerIdState(id);
    if (typeof window !== 'undefined') {
      const targetHash = id ? `#customers/${id}` : '#customers';
      if (window.location.hash !== targetHash) {
        window.history.pushState({ tab: 'customers', customerId: id }, '', targetHash);
      }
    }
  };

  // Browser back/forward navigation sync
  useEffect(() => {
    const handlePopState = () => {
      const nav = getInitialNavFromHash();
      setActiveTabState(nav.tab);
      setSelectedCustomerIdState(nav.customerId);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Voice engine states
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [parsedCommand, setParsedCommand] = useState<ParsedVoiceCommand | null>(null);
  const [pendingTransaction, setPendingTransaction] = useState<PendingTransactionDraft | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [accountAnswer, setAccountAnswer] = useState<AccountAnswer | null>(null);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [audioFeedbackEnabled, setAudioFeedbackEnabled] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Connectivity and PWA
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null);

  const isSpeechRecognitionSupported = voiceRecognition.isSupported();
  const isSpeechSynthesisSupported = voiceSynthesis.isSupported();
  const hasVoiceForCurrentLanguage = voiceSynthesis.hasVoiceForLanguage(language);

  // Sync to local storage
  useEffect(() => {
    saveStoredCustomers(customers);
  }, [customers]);

  useEffect(() => {
    saveStoredTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveStoredLanguage(language);
    voiceRecognition.setLanguage(language);
    voiceSynthesis.setLanguage(language);
  }, [language]);

  // Online / offline listeners
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const t = useCallback(
    (keyPath: string, params?: Record<string, string | number>) => {
      return translate(language, keyPath, params);
    },
    [language]
  );

  const formatCurr = useCallback((amount: number) => {
    return formatCurrency(amount);
  }, []);

  const formatDTime = useCallback(
    (isoDateStr: string, includeTime = true) => {
      return formatDateTime(isoDateStr, language, includeTime);
    },
    [language]
  );

  const showToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastMessage({ type, text });
    setTimeout(() => {
      setToastMessage((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const clearToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  const speakText = useCallback(
    (text: string, lang?: SupportedLanguage, onEnd?: () => void) => {
      if (!audioFeedbackEnabled) {
        onEnd?.();
        return;
      }
      setIsSpeaking(true);
      const targetLang = lang || language;
      const spoke = voiceSynthesis.speak(
        text,
        targetLang,
        () => {
          setIsSpeaking(false);
          onEnd?.();
        },
        () => {
          setIsSpeaking(false);
        }
      );
      if (!spoke) {
        setIsSpeaking(false);
      }
    },
    [audioFeedbackEnabled, language]
  );

  const replayLastSpoken = useCallback(() => {
    if (!audioFeedbackEnabled) return;
    setIsSpeaking(true);
    const replayed = voiceSynthesis.replay(
      () => setIsSpeaking(false),
      () => setIsSpeaking(false)
    );
    if (!replayed) {
      setIsSpeaking(false);
    }
  }, [audioFeedbackEnabled]);

  const stopSpeaking = useCallback(() => {
    voiceSynthesis.stop();
    setIsSpeaking(false);
  }, []);

  const setLanguage = useCallback(
    (lang: SupportedLanguage) => {
      stopSpeaking();
      setLanguageState(lang);
      const name = lang === 'hi-IN' ? 'हिन्दी (Hindi)' : lang === 'ta-IN' ? 'தமிழ் (Tamil)' : 'English (India)';
      showToast(`${translate(lang, 'nav.brandTitle')} — ${name}`, 'info');
    },
    [showToast, stopSpeaking]
  );

  const toggleAudioFeedback = useCallback(() => {
    setAudioFeedbackEnabled((prev) => {
      const next = !prev;
      if (!next) voiceSynthesis.stop();
      showToast(next ? t('nav.soundOn') : t('nav.soundOff'), 'info');
      return next;
    });
  }, [showToast, t]);

  // Main command processor
  const processInputText = useCallback(
    (text: string) => {
      if (!text || text.trim().length === 0) {
        setVoiceState('error');
        showToast(t('errors.genericSpeechErr'), 'error');
        return;
      }

      setVoiceState('processing');
      const parsed = parseVoiceCommand(text, customers);
      setParsedCommand(parsed);

      // 1. Today's Credit Query
      if (parsed.intent === 'ask_today_credit') {
        const todayStr = new Date().toISOString().split('T')[0];
        const todayCredits = transactions.filter(
          (tx) => tx.type === 'credit' && tx.date.startsWith(todayStr)
        );
        const total = todayCredits.reduce((sum, tx) => sum + tx.amount, 0);

        const answerText =
          todayCredits.length > 0
            ? t('answers.todayCreditGivenAnswer', { amount: total, count: todayCredits.length })
            : t('answers.noTxTodayAnswer');

        setAccountAnswer({
          title: t('dailySummary.todayCreditGiven'),
          text: answerText,
          transactions: todayCredits
        });
        setVoiceState('answering');
        speakText(answerText);
        return;
      }

      // 2. Today's Repayment Query
      if (parsed.intent === 'ask_today_repayment') {
        const todayStr = new Date().toISOString().split('T')[0];
        const todayRepayments = transactions.filter(
          (tx) => tx.type === 'repayment' && tx.date.startsWith(todayStr)
        );
        const total = todayRepayments.reduce((sum, tx) => sum + tx.amount, 0);

        const answerText =
          todayRepayments.length > 0
            ? t('answers.todayRepayCollectedAnswer', { amount: total, count: todayRepayments.length })
            : t('answers.noTxTodayAnswer');

        setAccountAnswer({
          title: t('dailySummary.todayRepayCollected'),
          text: answerText,
          transactions: todayRepayments
        });
        setVoiceState('answering');
        speakText(answerText);
        return;
      }

      // 3. Balance Query
      if (parsed.intent === 'ask_balance') {
        if (parsed.matchedCustomer) {
          const cust = parsed.matchedCustomer;
          const bal = cust.balance;
          const textAnswer =
            bal > 0
              ? t('answers.balanceAnswerOwes', { name: cust.name, balance: bal })
              : t('answers.balanceAnswerClear', { name: cust.name });

          setAccountAnswer({
            title: `${cust.name}`,
            text: textAnswer,
            customer: cust
          });
          setVoiceState('answering');
          speakText(textAnswer);
        } else if (parsed.ambiguousCustomers && parsed.ambiguousCustomers.length > 0) {
          setVoiceState('disambiguating');
          speakText(t('voiceModal.ambiguousTitle'));
        } else {
          setVoiceState('prompting_missing');
          speakText(t('voiceModal.selectCustomerPrompt'));
        }
        return;
      }

      // 4. History Query
      if (parsed.intent === 'ask_history') {
        if (parsed.matchedCustomer) {
          const cust = parsed.matchedCustomer;
          const custTx = transactions
            .filter((tx) => tx.customerId === cust.id)
            .slice(0, parsed.historyLimit || 3);

          const spokenSummary =
            custTx.length > 0
              ? t('answers.historyAnswerFound', {
                  name: cust.name,
                  count: custTx.length,
                  balance: cust.balance
                })
              : t('answers.historyAnswerNone', {
                  name: cust.name,
                  balance: cust.balance
                });

          setAccountAnswer({
            title: `${cust.name}`,
            text: spokenSummary,
            customer: cust,
            transactions: custTx
          });
          setVoiceState('answering');
          speakText(spokenSummary);
        } else if (parsed.ambiguousCustomers && parsed.ambiguousCustomers.length > 0) {
          setVoiceState('disambiguating');
          speakText(t('voiceModal.ambiguousTitle'));
        } else {
          setVoiceState('prompting_missing');
          speakText(t('voiceModal.selectCustomerPrompt'));
        }
        return;
      }

      // 5. Create Transaction
      if (parsed.intent === 'create_transaction') {
        if (parsed.ambiguousCustomers && parsed.ambiguousCustomers.length > 0) {
          setVoiceState('disambiguating');
          speakText(t('voiceModal.ambiguousTitle'));
          return;
        }

        if (parsed.missingFields.length > 0) {
          setVoiceState('prompting_missing');
          if (parsed.missingFields.includes('amount')) {
            speakText(t('voiceModal.selectQuickAmount'));
          } else if (parsed.missingFields.includes('customer')) {
            speakText(t('voiceModal.selectCustomerPrompt'));
          } else if (parsed.missingFields.includes('transactionType')) {
            speakText(t('voiceModal.isCreditOrRepay'));
          }
          return;
        }

        if (parsed.matchedCustomer && parsed.amount && parsed.transactionType) {
          const draft: PendingTransactionDraft = {
            customer: parsed.matchedCustomer,
            amount: parsed.amount,
            type: parsed.transactionType,
            spokenPhrase: text
          };

          setPendingTransaction(draft);
          setVoiceState('confirming');

          const confirmationSentence =
            draft.type === 'credit'
              ? t('confirmation.creditPromptSentence', {
                  amount: draft.amount,
                  name: draft.customer.name
                })
              : t('confirmation.repaymentPromptSentence', {
                  amount: draft.amount,
                  name: draft.customer.name
                });

          speakText(confirmationSentence);
          return;
        }
      }

      // 6. Unknown / Unclear
      setVoiceState('error');
      speakText(t('errors.genericSpeechErr'));
    },
    [customers, transactions, showToast, speakText, t]
  );

  const startVoiceSession = useCallback(() => {
    setVoiceModalOpen(true);
    setInterimTranscript('');
    setFinalTranscript('');
    setAccountAnswer(null);
    setPendingTransaction(null);
    setVoiceState('listening');
    stopSpeaking();

    const started = voiceRecognition.startListening({
      onStart: () => {
        setIsListening(true);
      },
      onInterimResult: (transcript) => {
        setInterimTranscript(transcript);
      },
      onFinalResult: (transcript) => {
        setInterimTranscript('');
        setFinalTranscript(transcript);
        processInputText(transcript);
      },
      onError: (errMsg) => {
        setIsListening(false);
        setVoiceState('error');
        showToast(errMsg, 'error');
      },
      onEnd: () => {
        setIsListening(false);
      }
    });

    if (!started && !isSpeechRecognitionSupported) {
      setVoiceState('idle');
    }
  }, [processInputText, showToast, stopSpeaking, isSpeechRecognitionSupported]);

  const stopVoiceSession = useCallback(() => {
    voiceRecognition.stopListening();
    stopSpeaking();
    setIsListening(false);
  }, [stopSpeaking]);

  const handleManualVoiceInput = useCallback(
    (text: string) => {
      stopVoiceSession();
      setFinalTranscript(text);
      setVoiceModalOpen(true);
      processInputText(text);
    },
    [stopVoiceSession, processInputText]
  );

  // Confirmation Flow: Never save before explicit confirmation
  const confirmPendingTransaction = useCallback(() => {
    if (!pendingTransaction || isSaving) return;

    setIsSaving(true);
    const { customer, amount, type, spokenPhrase } = pendingTransaction;
    const prevBal = customer.balance;
    const newBal = type === 'credit' ? prevBal + amount : Math.max(0, prevBal - amount);

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      customerId: customer.id,
      customerName: customer.name,
      amount,
      type,
      previousBalance: prevBal,
      newBalance: newBal,
      date: new Date().toISOString(),
      note: type === 'credit' ? t('customerDetail.goodsOnCredit') : t('customerDetail.cashRepayment'),
      spokenPhrase
    };

    const updatedCustomers = customers.map((c) => {
      if (c.id === customer.id) {
        return {
          ...c,
          balance: newBal,
          lastTransactionDate: newTx.date
        };
      }
      return c;
    });

    const updatedTransactions = [newTx, ...transactions];

    setCustomers(updatedCustomers);
    setTransactions(updatedTransactions);
    setPendingTransaction(null);
    setVoiceState('success');

    const successMessage =
      type === 'credit'
        ? t('errors.txSavedSuccessCredit', {
            amount: amount,
            name: customer.name,
            balance: newBal
          })
        : t('errors.txSavedSuccessRepay', {
            amount: amount,
            name: customer.name,
            balance: newBal
          });

    showToast(successMessage, 'success');
    speakText(successMessage);

    setTimeout(() => {
      setIsSaving(false);
      setVoiceModalOpen(false);
      setVoiceState('idle');
    }, 1800);
  }, [pendingTransaction, isSaving, customers, transactions, showToast, speakText, t]);

  const cancelPendingTransaction = useCallback(() => {
    setPendingTransaction(null);
    setVoiceState('idle');
    stopSpeaking();
    showToast(t('errors.txCancelledToast'), 'info');
  }, [stopSpeaking, showToast, t]);

  const updatePendingDraft = useCallback(
    (customer: Customer, amount: number, type: TransactionType) => {
      setPendingTransaction({
        customer,
        amount,
        type,
        spokenPhrase: pendingTransaction?.spokenPhrase || 'Manual correction'
      });
      setEditModalOpen(false);
      setVoiceState('confirming');

      const confirmationSentence =
        type === 'credit'
          ? t('confirmation.creditPromptSentence', { amount, name: customer.name })
          : t('confirmation.repaymentPromptSentence', { amount, name: customer.name });

      speakText(confirmationSentence);
    },
    [pendingTransaction, speakText, t]
  );

  const selectDisambiguatedCustomer = useCallback(
    (customer: Customer) => {
      if (!parsedCommand) return;
      const updatedParsed: ParsedVoiceCommand = {
        ...parsedCommand,
        matchedCustomer: customer,
        customerId: customer.id,
        customerName: customer.name,
        ambiguousCustomers: undefined,
        missingFields: parsedCommand.missingFields.filter((f) => f !== 'customer')
      };
      setParsedCommand(updatedParsed);

      if (updatedParsed.intent === 'ask_balance') {
        const bal = customer.balance;
        const textAnswer =
          bal > 0
            ? t('answers.balanceAnswerOwes', { name: customer.name, balance: bal })
            : t('answers.balanceAnswerClear', { name: customer.name });
        setAccountAnswer({ title: `${customer.name}`, text: textAnswer, customer });
        setVoiceState('answering');
        speakText(textAnswer);
        return;
      }

      if (updatedParsed.intent === 'ask_history') {
        const custTx = transactions.filter((tx) => tx.customerId === customer.id).slice(0, 3);
        const textAnswer =
          custTx.length > 0
            ? t('answers.historyAnswerFound', {
                name: customer.name,
                count: custTx.length,
                balance: customer.balance
              })
            : t('answers.historyAnswerNone', {
                name: customer.name,
                balance: customer.balance
              });
        setAccountAnswer({ title: `${customer.name}`, text: textAnswer, customer, transactions: custTx });
        setVoiceState('answering');
        speakText(textAnswer);
        return;
      }

      if (updatedParsed.amount && updatedParsed.transactionType) {
        const draft: PendingTransactionDraft = {
          customer,
          amount: updatedParsed.amount,
          type: updatedParsed.transactionType,
          spokenPhrase: updatedParsed.rawText
        };
        setPendingTransaction(draft);
        setVoiceState('confirming');
        speakText(
          draft.type === 'credit'
            ? t('confirmation.creditPromptSentence', { amount: draft.amount, name: draft.customer.name })
            : t('confirmation.repaymentPromptSentence', { amount: draft.amount, name: draft.customer.name })
        );
      } else {
        setVoiceState('prompting_missing');
      }
    },
    [parsedCommand, transactions, speakText, t]
  );

  const supplyMissingValue = useCallback(
    (field: 'customer' | 'amount' | 'transactionType', value: any) => {
      if (!parsedCommand) return;

      const updatedMissing = parsedCommand.missingFields.filter((f) => f !== field);
      const updated: ParsedVoiceCommand = {
        ...parsedCommand,
        missingFields: updatedMissing,
        ...(field === 'customer' ? { matchedCustomer: value, customerId: value.id, customerName: value.name } : {}),
        ...(field === 'amount' ? { amount: Number(value) } : {}),
        ...(field === 'transactionType' ? { transactionType: value as TransactionType } : {})
      };

      setParsedCommand(updated);

      if (updated.missingFields.length === 0 && updated.matchedCustomer && updated.amount && updated.transactionType) {
        const draft: PendingTransactionDraft = {
          customer: updated.matchedCustomer,
          amount: updated.amount,
          type: updated.transactionType,
          spokenPhrase: updated.rawText
        };
        setPendingTransaction(draft);
        setVoiceState('confirming');
        speakText(
          draft.type === 'credit'
            ? t('confirmation.creditPromptSentence', { amount: draft.amount, name: draft.customer.name })
            : t('confirmation.repaymentPromptSentence', { amount: draft.amount, name: draft.customer.name })
        );
      }
    },
    [parsedCommand, speakText, t]
  );

  const addQuickCustomer = useCallback(
    (name: string, phone: string, notes?: string): Customer => {
      const newCust: Customer = {
        id: `c-${Date.now()}`,
        name: name.trim(),
        phone: phone.trim() || '+91 98000 00000',
        balance: 0,
        avatarBg: 'bg-teal-100 text-teal-800',
        notes: notes || 'Added via Verity Voice'
      };
      setCustomers((prev) => [newCust, ...prev]);
      showToast(`${t('customers.pageTitle')}: ${newCust.name}`, 'success');
      return newCust;
    },
    [showToast, t]
  );

  // Undo / Reversal Flow with audit trail
  const undoTransaction = useCallback(
    (transactionId: string): boolean => {
      const targetTx = transactions.find((tx) => tx.id === transactionId);
      if (!targetTx || targetTx.isReversal) {
        showToast('Cannot reverse this transaction.', 'error');
        return false;
      }

      const targetCust = customers.find((c) => c.id === targetTx.customerId);
      if (!targetCust) {
        showToast('Customer account not found for reversal.', 'error');
        return false;
      }

      // Reversal logic:
      // If original was credit, reversal is a repayment of that amount
      // If original was repayment, reversal is a credit of that amount
      const reversalType: TransactionType = targetTx.type === 'credit' ? 'repayment' : 'credit';
      const prevBal = targetCust.balance;
      const newBal = reversalType === 'credit' ? prevBal + targetTx.amount : Math.max(0, prevBal - targetTx.amount);

      const reversalTx: Transaction = {
        id: `tx-rev-${Date.now()}`,
        customerId: targetCust.id,
        customerName: targetCust.name,
        amount: targetTx.amount,
        type: reversalType,
        previousBalance: prevBal,
        newBalance: newBal,
        date: new Date().toISOString(),
        note: `[${t('history.reversalBadge')}] Reversal of #${targetTx.id.slice(-6)}: ${targetTx.note || ''}`,
        isReversal: true,
        reversalOfTxId: targetTx.id
      };

      const updatedCustomers = customers.map((c) => {
        if (c.id === targetCust.id) {
          return {
            ...c,
            balance: newBal,
            lastTransactionDate: reversalTx.date
          };
        }
        return c;
      });

      const updatedTransactions = [reversalTx, ...transactions];

      setCustomers(updatedCustomers);
      setTransactions(updatedTransactions);

      const msg = t('errors.reversalSavedSuccess', {
        name: targetCust.name,
        balance: newBal
      });
      showToast(msg, 'success');
      speakText(msg);
      return true;
    },
    [transactions, customers, showToast, speakText, t]
  );

  // CSV Export
  const exportToCsv = useCallback(() => {
    try {
      const headers = ['Transaction ID', 'Date', 'Customer Name', 'Type', 'Amount (INR)', 'Previous Balance', 'New Balance', 'Notes', 'Spoken Phrase', 'Is Reversal'];
      const rows = transactions.map((tx) => [
        `"${tx.id}"`,
        `"${tx.date}"`,
        `"${tx.customerName.replace(/"/g, '""')}"`,
        `"${tx.type}"`,
        tx.amount,
        tx.previousBalance,
        tx.newBalance,
        `"${(tx.note || '').replace(/"/g, '""')}"`,
        `"${(tx.spokenPhrase || '').replace(/"/g, '""')}"`,
        tx.isReversal ? 'YES' : 'NO'
      ]);

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `verity-ledger-export-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('Ledger successfully exported to CSV file.', 'success');
    } catch (e) {
      console.error('CSV export failed:', e);
      showToast('Failed to export CSV file.', 'error');
    }
  }, [transactions, showToast]);

  // JSON Full Backup
  const exportBackupJson = useCallback(() => {
    try {
      const backupData = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        customers,
        transactions,
        language
      };
      const jsonStr = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `verity-ledger-backup-${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('Full JSON backup downloaded.', 'success');
    } catch (e) {
      console.error('JSON export failed:', e);
      showToast('Failed to download JSON backup.', 'error');
    }
  }, [customers, transactions, language, showToast]);

  // JSON Restore
  const importBackupJson = useCallback(
    (jsonString: string): boolean => {
      try {
        const parsed = JSON.parse(jsonString);
        if (!parsed.customers || !Array.isArray(parsed.customers) || !parsed.transactions || !Array.isArray(parsed.transactions)) {
          showToast(t('backupRestore.importErrorToast'), 'error');
          return false;
        }

        setCustomers(parsed.customers);
        setTransactions(parsed.transactions);
        if (parsed.language) {
          setLanguageState(parsed.language);
        }

        showToast(t('backupRestore.importSuccessToast'), 'success');
        return true;
      } catch (e) {
        console.error('Failed to import JSON backup:', e);
        showToast(t('backupRestore.importErrorToast'), 'error');
        return false;
      }
    },
    [showToast, t]
  );

  const resetAllData = useCallback(() => {
    const reset = resetLedgerData();
    setCustomers(reset.customers);
    setTransactions(reset.transactions);
    setPendingTransaction(null);
    setAccountAnswer(null);
    setVoiceModalOpen(false);
    setVoiceState('idle');
    stopSpeaking();
    showToast(t('errors.resetSuccessToast'), 'info');
  }, [showToast, stopSpeaking, t]);

  const promptInstallPwa = useCallback(() => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          showToast('Thank you for installing Verity!', 'success');
        }
        setDeferredInstallPrompt(null);
      });
    }
  }, [deferredInstallPrompt, showToast]);

  return (
    <LedgerContext.Provider
      value={{
        customers,
        transactions,
        language,
        activeTab,
        selectedCustomerId,
        searchQuery,
        isListening,
        isSpeaking,
        voiceModalOpen,
        voiceState,
        interimTranscript,
        finalTranscript,
        parsedCommand,
        pendingTransaction,
        editModalOpen,
        accountAnswer,
        toastMessage,
        isSpeechRecognitionSupported,
        isSpeechSynthesisSupported,
        hasVoiceForCurrentLanguage,
        audioFeedbackEnabled,
        isSaving,
        isOnline,
        canInstallPwa: Boolean(deferredInstallPrompt),
        t,
        formatCurrency: formatCurr,
        formatDateTime: formatDTime,
        setLanguage,
        setActiveTab,
        setSelectedCustomerId,
        setSearchQuery,
        setVoiceModalOpen,
        setEditModalOpen,
        toggleAudioFeedback,
        startVoiceSession,
        stopVoiceSession,
        handleManualVoiceInput,
        confirmPendingTransaction,
        cancelPendingTransaction,
        updatePendingDraft,
        selectDisambiguatedCustomer,
        supplyMissingValue,
        addQuickCustomer,
        undoTransaction,
        exportToCsv,
        exportBackupJson,
        importBackupJson,
        resetAllData,
        clearToast,
        speakText,
        replayLastSpoken,
        stopSpeaking,
        promptInstallPwa
      }}
    >
      {children}
    </LedgerContext.Provider>
  );
};

export const useLedger = () => {
  const context = useContext(LedgerContext);
  if (!context) {
    throw new Error('useLedger must be used within a LedgerProvider');
  }
  return context;
};
