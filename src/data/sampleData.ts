import { Customer, Transaction, LanguageOption, SupportedLanguage } from '../types';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'en-IN',
    name: 'English (India)',
    nativeName: 'English (IN)',
    samplePhrase: 'Add 240 rupees credit to Sharma'
  },
  {
    code: 'hi-IN',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    samplePhrase: 'शर्मा को 240 रुपये उधार लिखो'
  },
  {
    code: 'ta-IN',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    samplePhrase: 'சர்மாவுக்கு 240 ரூபாய் கடன் போடு'
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'c-1',
    name: 'Ramesh Sharma',
    phone: '+91 98450 12345',
    balance: 1450,
    lastTransactionDate: new Date(Date.now() - 3600000 * 2).toISOString(),
    notes: 'Regular customer — Teacher at Model School',
    avatarBg: 'bg-amber-100 text-amber-800'
  },
  {
    id: 'c-2',
    name: 'Meena Devi',
    phone: '+91 98451 23456',
    balance: 380,
    lastTransactionDate: new Date(Date.now() - 3600000 * 24).toISOString(),
    notes: 'Asha worker, clears balance bi-weekly',
    avatarBg: 'bg-rose-100 text-rose-800'
  },
  {
    id: 'c-3',
    name: 'Suresh Kumar',
    phone: '+91 98452 34567',
    balance: 920,
    lastTransactionDate: new Date(Date.now() - 3600000 * 48).toISOString(),
    notes: 'Electrician near Main Chowk',
    avatarBg: 'bg-blue-100 text-blue-800'
  },
  {
    id: 'c-4',
    name: 'Rajesh Patel',
    phone: '+91 98453 45678',
    balance: 2100,
    lastTransactionDate: new Date(Date.now() - 3600000 * 72).toISOString(),
    notes: 'Vegetable stall vendor',
    avatarBg: 'bg-emerald-100 text-emerald-800'
  },
  {
    id: 'c-5',
    name: 'Anitha Sundaram',
    phone: '+91 98454 56789',
    balance: 0,
    lastTransactionDate: new Date(Date.now() - 3600000 * 96).toISOString(),
    notes: 'Always pays on time, settled full balance',
    avatarBg: 'bg-purple-100 text-purple-800'
  },
  {
    id: 'c-6',
    name: 'Vikram Singh',
    phone: '+91 98455 67890',
    balance: 640,
    lastTransactionDate: new Date(Date.now() - 3600000 * 120).toISOString(),
    notes: 'Auto driver',
    avatarBg: 'bg-cyan-100 text-cyan-800'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-101',
    customerId: 'c-1',
    customerName: 'Ramesh Sharma',
    amount: 350,
    type: 'credit',
    previousBalance: 1100,
    newBalance: 1450,
    date: new Date(Date.now() - 3600000 * 2).toISOString(),
    note: 'Aashirvaad Atta 5kg & Fortune Mustard Oil',
    spokenPhrase: 'Add 350 rupees credit to Sharma'
  },
  {
    id: 'tx-102',
    customerId: 'c-2',
    customerName: 'Meena Devi',
    amount: 200,
    type: 'repayment',
    previousBalance: 580,
    newBalance: 380,
    date: new Date(Date.now() - 3600000 * 24).toISOString(),
    note: 'Cash repayment via son',
    spokenPhrase: 'Meena paid 200 rupees'
  },
  {
    id: 'tx-103',
    customerId: 'c-3',
    customerName: 'Suresh Kumar',
    amount: 420,
    type: 'credit',
    previousBalance: 500,
    newBalance: 920,
    date: new Date(Date.now() - 3600000 * 48).toISOString(),
    note: 'Sugar 2kg, Tea packet & Parle-G box',
    spokenPhrase: 'Suresh credit 420 rupees'
  },
  {
    id: 'tx-104',
    customerId: 'c-4',
    customerName: 'Rajesh Patel',
    amount: 600,
    type: 'credit',
    previousBalance: 1500,
    newBalance: 2100,
    date: new Date(Date.now() - 3600000 * 72).toISOString(),
    note: 'Basmati Rice 5kg',
    spokenPhrase: 'Add 600 rupees credit to Patel'
  },
  {
    id: 'tx-105',
    customerId: 'c-5',
    customerName: 'Anitha Sundaram',
    amount: 450,
    type: 'repayment',
    previousBalance: 450,
    newBalance: 0,
    date: new Date(Date.now() - 3600000 * 96).toISOString(),
    note: 'Full settlement via UPI',
    spokenPhrase: 'Anitha cleared 450 rupees'
  }
];

const STORAGE_KEY_CUSTOMERS = 'verity_customers_v1';
const STORAGE_KEY_TRANSACTIONS = 'verity_transactions_v1';
const STORAGE_KEY_LANGUAGE = 'verity_language_v1';

export function loadStoredCustomers(): Customer[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOMERS);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to load customers from local storage:', e);
  }
  return INITIAL_CUSTOMERS;
}

export function saveStoredCustomers(customers: Customer[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_CUSTOMERS, JSON.stringify(customers));
  } catch (e) {
    console.error('Failed to save customers to local storage:', e);
  }
}

export function loadStoredTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TRANSACTIONS);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to load transactions from local storage:', e);
  }
  return INITIAL_TRANSACTIONS;
}

export function saveStoredTransactions(transactions: Transaction[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(transactions));
  } catch (e) {
    console.error('Failed to save transactions to local storage:', e);
  }
}

export function loadStoredLanguage(): SupportedLanguage {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LANGUAGE);
    if (raw === 'en-IN' || raw === 'hi-IN' || raw === 'ta-IN') {
      return raw;
    }
  } catch (e) {
    console.error('Failed to load language:', e);
  }
  return 'en-IN';
}

export function saveStoredLanguage(lang: SupportedLanguage): void {
  try {
    localStorage.setItem(STORAGE_KEY_LANGUAGE, lang);
  } catch (e) {
    console.error('Failed to save language:', e);
  }
}

export function resetLedgerData(): { customers: Customer[]; transactions: Transaction[] } {
  localStorage.removeItem(STORAGE_KEY_CUSTOMERS);
  localStorage.removeItem(STORAGE_KEY_TRANSACTIONS);
  return {
    customers: INITIAL_CUSTOMERS,
    transactions: INITIAL_TRANSACTIONS
  };
}
