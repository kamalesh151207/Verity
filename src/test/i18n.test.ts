import { describe, it, expect } from 'vitest';
import { t, translations, formatCurrency } from '../i18n';
import { SupportedLanguage } from '../types';

describe('i18n Multi-Language System', () => {
  const languages: SupportedLanguage[] = ['en-IN', 'ta-IN', 'hi-IN'];

  it('provides complete dictionaries for English, Tamil, and Hindi', () => {
    for (const lang of languages) {
      expect(translations[lang]).toBeDefined();
      expect(translations[lang].nav.brandTitle).toBeDefined();
      expect(translations[lang].dashboard.heroTitle).toBeDefined();
      expect(translations[lang].confirmation.creditSaleLabel).toBeDefined();
      expect(translations[lang].customers.pageTitle).toBeDefined();
      expect(translations[lang].history.undoReversalBtn).toBeDefined();
      expect(translations[lang].dailySummary.title).toBeDefined();
      expect(translations[lang].backupRestore.title).toBeDefined();
    }
  });

  it('translates navigation and brand correctly in each language', () => {
    expect(t('en-IN', 'nav.brandTitle')).toBe('Verity');
    expect(t('ta-IN', 'nav.brandTitle')).toBe('வெரிட்டி');
    expect(t('hi-IN', 'nav.brandTitle')).toBe('वेरीटी');
  });

  it('performs parameter interpolation properly in all languages', () => {
    // English
    const enRes = t('en-IN', 'confirmation.creditPromptSentence', { amount: 240, name: 'Sharma' });
    expect(enRes).toContain('240');
    expect(enRes).toContain('Sharma');

    // Tamil
    const taRes = t('ta-IN', 'confirmation.creditPromptSentence', { amount: 240, name: 'சர்மா' });
    expect(taRes).toContain('240');
    expect(taRes).toContain('சர்மா');
    expect(taRes).toContain('கடன்');

    // Hindi
    const hiRes = t('hi-IN', 'confirmation.creditPromptSentence', { amount: 240, name: 'शर्मा' });
    expect(hiRes).toContain('240');
    expect(hiRes).toContain('शर्मा');
    expect(hiRes).toContain('उधार');
  });

  it('falls back safely to English when a key is missing in another language', () => {
    const fallback = t('ta-IN', 'non.existent.key' as any);
    expect(fallback).toBe('non.existent.key');
  });

  it('formats Indian currency consistently with rupee symbol', () => {
    expect(formatCurrency(1450)).toBe('₹1,450');
    expect(formatCurrency(240)).toBe('₹240');
    expect(formatCurrency(100000)).toBe('₹1,00,000');
  });
});
