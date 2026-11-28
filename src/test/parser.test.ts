import { describe, it, expect } from 'vitest';
import { parseVoiceCommand, extractAmount, detectTransactionType, matchCustomer } from '../services/voice/parser';
import { INITIAL_CUSTOMERS } from '../data/sampleData';

describe('Kirana NLU Multilingual Voice Parser', () => {
  describe('Amount extraction', () => {
    it('extracts numbers with and without currency symbols', () => {
      expect(extractAmount('Add 240 rupees credit')).toBe(240);
      expect(extractAmount('Sharma gave ₹500')).toBe(500);
      expect(extractAmount('350/-')).toBe(350);
      expect(extractAmount('420 rs')).toBe(420);
    });

    it('extracts colloquial spoken Indian numbers', () => {
      expect(extractAmount('dhai sau')).toBe(250);
      expect(extractAmount('dedh sau')).toBe(150);
      expect(extractAmount('do sau')).toBe(200);
      expect(extractAmount('paanch sau')).toBe(500);
      expect(extractAmount('two hundred forty')).toBe(240);
    });
  });

  describe('Transaction type detection', () => {
    it('detects credit sales in English, Tamil, and Hindi', () => {
      expect(detectTransactionType('Add 240 credit to Sharma')).toBe('credit');
      expect(detectTransactionType('சர்மாவுக்கு 240 ரூபாய் கடன் போடு')).toBe('credit');
      expect(detectTransactionType('शर्मा को 240 रुपये उधार लिखो')).toBe('credit');
      expect(detectTransactionType('lent 500 to Meena')).toBe('credit');
    });

    it('detects repayments in English, Tamil, and Hindi', () => {
      expect(detectTransactionType('Sharma paid 100 rupees')).toBe('repayment');
      expect(detectTransactionType('சர்மா 100 ரூபாய் கொடுத்தார்')).toBe('repayment');
      expect(detectTransactionType('शर्मा ने 100 रुपये जमा किए')).toBe('repayment');
      expect(detectTransactionType('Received 300 rupees from Suresh')).toBe('repayment');
    });
  });

  describe('Customer matching', () => {
    it('matches exact and partial customer names', () => {
      const match1 = matchCustomer('Add 240 rupees to Sharma', INITIAL_CUSTOMERS);
      expect(match1.matched?.name).toBe('Ramesh Sharma');

      const match2 = matchCustomer('Meena paid 200', INITIAL_CUSTOMERS);
      expect(match2.matched?.name).toBe('Meena Devi');

      const match3 = matchCustomer('Suresh 300', INITIAL_CUSTOMERS);
      expect(match3.matched?.name).toBe('Suresh Kumar');
    });

    it('handles Tamil and Hindi grammatical suffixes', () => {
      const matchTa = matchCustomer('சர்மாவுக்கு 240 கடன்', INITIAL_CUSTOMERS);
      expect(matchTa.matched?.name).toBe('Ramesh Sharma');

      const matchHi = matchCustomer('शर्मा को 240 उधार', INITIAL_CUSTOMERS);
      expect(matchHi.matched?.name).toBe('Ramesh Sharma');
    });
  });

  describe('Full command parsing & intents', () => {
    it('parses credit command end-to-end', () => {
      const res = parseVoiceCommand('Add 240 rupees credit to Sharma', INITIAL_CUSTOMERS);
      expect(res.intent).toBe('create_transaction');
      expect(res.matchedCustomer?.name).toBe('Ramesh Sharma');
      expect(res.amount).toBe(240);
      expect(res.transactionType).toBe('credit');
      expect(res.missingFields.length).toBe(0);
    });

    it('parses repayment command end-to-end', () => {
      const res = parseVoiceCommand('Sharma paid 100 rupees', INITIAL_CUSTOMERS);
      expect(res.intent).toBe('create_transaction');
      expect(res.matchedCustomer?.name).toBe('Ramesh Sharma');
      expect(res.amount).toBe(100);
      expect(res.transactionType).toBe('repayment');
      expect(res.missingFields.length).toBe(0);
    });

    it('parses balance query in English, Tamil, and Hindi', () => {
      const q1 = parseVoiceCommand("What is Sharma's balance?", INITIAL_CUSTOMERS);
      expect(q1.intent).toBe('ask_balance');
      expect(q1.matchedCustomer?.name).toBe('Ramesh Sharma');

      const q2 = parseVoiceCommand('சர்மா பாக்கி எவ்வளவு', INITIAL_CUSTOMERS);
      expect(q2.intent).toBe('ask_balance');

      const q3 = parseVoiceCommand('शर्मा का कितना बाकी है', INITIAL_CUSTOMERS);
      expect(q3.intent).toBe('ask_balance');
    });

    it('parses history query with limit', () => {
      const res = parseVoiceCommand("Show Meena's last three transactions", INITIAL_CUSTOMERS);
      expect(res.intent).toBe('ask_history');
      expect(res.matchedCustomer?.name).toBe('Meena Devi');
      expect(res.historyLimit).toBe(3);
    });

    it('parses daily credit and repayment questions', () => {
      const qCredit = parseVoiceCommand('How much credit did I give today?', INITIAL_CUSTOMERS);
      expect(qCredit.intent).toBe('ask_today_credit');

      const qRepay = parseVoiceCommand('How much repayment collected today?', INITIAL_CUSTOMERS);
      expect(qRepay.intent).toBe('ask_today_repayment');
    });

    it('flags missing fields when speech is incomplete', () => {
      const missingAmount = parseVoiceCommand('Add credit to Sharma', INITIAL_CUSTOMERS);
      expect(missingAmount.missingFields).toContain('amount');

      const missingCust = parseVoiceCommand('Add 240 rupees credit', INITIAL_CUSTOMERS);
      expect(missingCust.missingFields).toContain('customer');
    });
  });
});
