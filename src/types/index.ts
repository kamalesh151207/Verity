export type TransactionType = 'credit' | 'repayment';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  balance: number; // Positive = customer owes money (credit), 0 = settled
  lastTransactionDate?: string;
  notes?: string;
  avatarBg?: string;
}

export interface Transaction {
  id: string;
  customerId: string;
  customerName: string;
  amount: number;
  type: TransactionType; // 'credit' increases balance owed, 'repayment' reduces it
  previousBalance: number;
  newBalance: number;
  date: string; // ISO string
  note?: string;
  spokenPhrase?: string;
  isReversal?: boolean;
  reversalOfTxId?: string;
}

export type SupportedLanguage = 'en-IN' | 'hi-IN' | 'ta-IN';

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  samplePhrase: string;
}

export type IntentType =
  | 'create_transaction'
  | 'ask_balance'
  | 'ask_history'
  | 'ask_today_credit'
  | 'ask_today_repayment'
  | 'unknown';

export interface ParsedVoiceCommand {
  intent: IntentType;
  rawText: string;
  customerName?: string;
  customerId?: string;
  matchedCustomer?: Customer;
  ambiguousCustomers?: Customer[];
  amount?: number;
  transactionType?: TransactionType;
  historyLimit?: number;
  missingFields: ('customer' | 'amount' | 'transactionType')[];
  confidence: number;
  explanation: string;
}

export type VoiceState =
  | 'idle'
  | 'listening'
  | 'processing'
  | 'confirming'
  | 'disambiguating'
  | 'prompting_missing'
  | 'answering'
  | 'success'
  | 'error';

export type NavigationTab =
  | 'dashboard'
  | 'customers'
  | 'history'
  | 'summary'
  | 'backup'
  | 'settings';
