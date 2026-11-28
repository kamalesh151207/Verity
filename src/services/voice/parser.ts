import { Customer, ParsedVoiceCommand, TransactionType } from '../../types';

// Multilingual number word dictionaries
const NUMBER_WORDS: Record<string, number> = {
  // English words
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
  seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000,
  
  // Hindi transliterated & Devanagari words
  ek: 1, do: 2, teen: 3, chaar: 4, paanch: 5, chhah: 6, saat: 7, aath: 8, nau: 9, das: 10,
  sau: 100, hazaar: 1000, dedh: 150, dhai: 250, 'dhai sau': 250, 'dedh sau': 150,
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'छह': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10,
  'बीस': 20, 'तीस': 30, 'चालीस': 40, 'पचास': 50, 'सौ': 100, 'हज़ार': 1000, 'हजार': 1000,
  'दो सौ': 200, 'तीन सौ': 300, 'चार सौ': 400, 'पांच सौ': 500,

  // Tamil transliterated & Tamil script words
  ondru: 1, rendu: 2, moonru: 3, naangu: 4, ainthu: 5, aaru: 6, yezhu: 7, ettu: 8, onbathu: 9, pathu: 10,
  nooru: 100, aayiram: 1000,
  'ஒன்று': 1, 'இரண்டு': 2, 'மூன்று': 3, 'நான்கு': 4, 'ஐந்து': 5, 'ஆறு': 6, 'ஏழு': 7, 'எட்டு': 8, 'ஒன்பது': 9, 'பத்து': 10,
  'இருபது': 20, 'முப்பது': 30, 'நாற்பது': 40, 'ஐம்பது': 50, 'நூறு': 100, 'ஆயிரம்': 1000,
  'இருநூறு': 200, 'முந்நூறு': 300, 'நானூறு': 400, 'ஐந்நூறு': 500
};

/**
 * Extracts numeric amount from spoken string.
 * Handles digits ("240", "₹500", "500rs", "240.50")
 * and Indian spoken phrasing ("dhai sau", "two hundred forty", "500 rupees").
 */
export function extractAmount(text: string): number | undefined {
  const clean = text.toLowerCase();

  // 1. Direct digit match: e.g. "240", "₹240", "240 rupees", "rs 240", "240/-"
  const digitRegex = /(?:₹|rs\.?|rupees|inr)?\s*(\d+(?:\.\d+)?)\s*(?:₹|rs\.?|rupees|inr|\/\-|roopaye|rubai|kadan)?/i;
  const digitMatch = clean.match(digitRegex);
  if (digitMatch && digitMatch[1]) {
    const val = parseFloat(digitMatch[1]);
    if (!isNaN(val) && val > 0) {
      return val;
    }
  }

  // 2. Hindi special colloquials
  if (clean.includes('dhai sau') || clean.includes('ढाई सौ')) return 250;
  if (clean.includes('dedh sau') || clean.includes('डेढ़ सौ')) return 150;
  if (clean.includes('paanch sau') || clean.includes('पाँच सौ') || clean.includes('पांच सौ')) return 500;
  if (clean.includes('do sau') || clean.includes('दो सौ')) return 200;
  if (clean.includes('teen sau') || clean.includes('तीन सौ')) return 300;
  if (clean.includes('chaar sau') || clean.includes('चार सौ')) return 400;

  // 3. Spoken English numbers like "two hundred forty", "two hundred and forty"
  const tokens = clean.split(/\s+/);
  let total = 0;
  let current = 0;
  let foundAny = false;

  for (const token of tokens) {
    const stripped = token.replace(/[^a-z0-9]/g, '');
    if (NUMBER_WORDS[stripped] !== undefined) {
      foundAny = true;
      const num = NUMBER_WORDS[stripped];
      if (num === 100) {
        current = (current === 0 ? 1 : current) * 100;
      } else if (num === 1000) {
        current = (current === 0 ? 1 : current) * 1000;
        total += current;
        current = 0;
      } else {
        current += num;
      }
    }
  }
  total += current;

  if (foundAny && total > 0) {
    return total;
  }

  return undefined;
}

/**
 * Detects if the utterance is an account balance question.
 * e.g., "What is Sharma's balance?", "How much does Sharma owe?", "Check Sharma balance",
 * "ரவி எவ்வளவு பாக்கி?", "சர்மா பாக்கி எவ்வளவு?", "शर्मा का कितना बाकी है?"
 */
export function isBalanceQuery(text: string): boolean {
  const lower = text.toLowerCase();
  const balanceKeywords = [
    'balance',
    'what is',
    'how much does',
    'how much',
    'owe',
    'owes',
    'baki',
    'baaki',
    'kitna baki',
    'kitna baaki',
    'kitna dena',
    'hisab',
    'hisaab',
    'khata',
    'bakki',
    'paakki',
    'evvalavu',
    'evvalavu bakki',
    'en baaki',
    'பேலன்ஸ்',
    'பாக்கி',
    'எவ்வளவு',
    'பற்று',
    'இருப்பு',
    'बैलेंस',
    'बाकी',
    'कितना बाकी',
    'खाता'
  ];

  return balanceKeywords.some((kw) => lower.includes(kw));
}

/**
 * Detects if the utterance asks about today's credit given.
 * e.g. "How much credit did I give today?", "आज मैंने कितना उधार दिया?", "இன்று நான் எவ்வளவு கடன் கொடுத்தேன்?"
 */
export function isTodayCreditQuery(text: string): boolean {
  const lower = text.toLowerCase();
  const todayCreditPatterns = [
    'credit did i give today',
    'credit given today',
    'how much credit today',
    'today credit',
    'aaj ka udhar',
    'aaj kitna udhar',
    'kitna udhar diya',
    'inru kadan',
    'inraiya kadan',
    'evvalavu kadan koduthen',
    'இன்று எவ்வளவு கடன்',
    'இன்று நான் எவ்வளவு கடன் கொடுத்தேன்',
    'இன்றைய கடன்',
    'आज कितना उधार दिया',
    'आज का उधार',
    'मैंने आज कितना उधार दिया'
  ];
  return todayCreditPatterns.some((p) => lower.includes(p));
}

/**
 * Detects if the utterance asks about today's repayments collected.
 * e.g. "How much repayment collected today?", "What was collected today?", "आज कितना जमा हुआ?", "இன்று எவ்வளவு வசூலானது?"
 */
export function isTodayRepaymentQuery(text: string): boolean {
  const lower = text.toLowerCase();
  const todayRepaymentPatterns = [
    'repayment collected today',
    'repayment today',
    'collected today',
    'collection today',
    'paid today',
    'aaj kitna jama',
    'aaj kitna mila',
    'aaj ki vasuli',
    'inru varavu',
    'inru evvalavu vasul',
    'inru panam',
    'இன்று எவ்வளவு வசூல்',
    'இன்று எவ்வளவு வசூலானது',
    'இன்றைய வரவு',
    'இன்று பெற்ற தொகை',
    'आज कितना जमा हुआ',
    'आज कितनी वसूली हुई',
    'आज कितना पैसा मिला'
  ];
  return todayRepaymentPatterns.some((p) => lower.includes(p));
}

/**
 * Detects if the utterance is a transaction history query.
 * e.g., "Show Meena's last three transactions", "Sharma last transaction", "Show history for Suresh"
 */
export function isHistoryQuery(text: string): { isHistory: boolean; count?: number } {
  const lower = text.toLowerCase();
  const historyKeywords = [
    'last',
    'previous',
    'history',
    'transactions',
    'recent',
    'pichla',
    'pichle',
    'purana',
    'kadaisi',
    'pinpu',
    'varalaaru',
    'கடந்த',
    'முந்தைய',
    'पिछले',
    'लेन-देन',
    'कहाँ तक',
    'கடைசி',
    'பரிவர்த்தனை'
  ];

  const hasHistoryKw = historyKeywords.some((kw) => lower.includes(kw));
  if (!hasHistoryKw) {
    return { isHistory: false };
  }

  // Check if a specific count was spoken (e.g. "last three", "last 3", "last five")
  let count = 3; // Default to 3
  const countMatch = lower.match(/(?:last|previous|pichle|kadaisi)\s*(\d+|one|two|three|four|five|do|teen|chaar|paanch|rendu|moonru|naangu|ainthu|இரண்டு|மூன்று|நான்கு|ஐந்து|दो|तीन|चार|पांच)/i);
  if (countMatch && countMatch[1]) {
    const val = countMatch[1];
    if (!isNaN(parseInt(val, 10))) {
      count = parseInt(val, 10);
    } else if (val === 'one' || val === 'ek' || val === 'ondru') count = 1;
    else if (val === 'two' || val === 'do' || val === 'rendu' || val === 'दो' || val === 'இரண்டு') count = 2;
    else if (val === 'three' || val === 'teen' || val === 'moonru' || val === 'तीन' || val === 'மூன்று') count = 3;
    else if (val === 'four' || val === 'chaar' || val === 'naangu' || val === 'चार' || val === 'நான்கு') count = 4;
    else if (val === 'five' || val === 'paanch' || val === 'ainthu' || val === 'पांच' || val === 'ஐந்து') count = 5;
  }

  return { isHistory: true, count };
}

/**
 * Detects whether the transaction is credit (giving credit / adding to debt)
 * or repayment (customer paying back / reducing debt).
 */
export function detectTransactionType(text: string): TransactionType | undefined {
  const lower = text.toLowerCase();

  // Repayment indicators (English, Hindi, Tamil, Transliterated)
  const repaymentKeywords = [
    'paid',
    'pay',
    'repaid',
    'repayment',
    'cleared',
    'settled',
    'gave',
    'received',
    'jama',
    'diya',
    'mila',
    'chuka',
    'chukaya',
    'jama kiya',
    'adaithar',
    'koduthar',
    'seluthinaar',
    'varavu',
    'petrukkonden',
    'kuduthar',
    'செலுத்தினார்',
    'கொடுத்தார்',
    'வரவு',
    'செலுத்திவிட்டார்',
    'தீர்த்தார்',
    'जमा',
    'दिया',
    'चुकाया',
    'मिला',
    'भुगतान'
  ];

  // Credit indicators
  const creditKeywords = [
    'credit',
    'add credit',
    'add',
    'lent',
    'lend',
    'took',
    'borrow',
    'udhar',
    'udhari',
    'kadan',
    'khate me jodo',
    'likho',
    'podu',
    'serkka',
    'serkavum',
    'கடன்',
    'உதார்',
    'உதாரி',
    'கடன் போடு',
    'உதாரி போடு',
    'கடன் கொடு',
    'சேர்க்கவும்',
    'உதார் கொடு',
    'उधार',
    'उधारी',
    'लिखो',
    'जोड़ो',
    'क्रेडिट'
  ];

  // Priority check
  const hasRepay = repaymentKeywords.some((kw) => new RegExp(`\\b${kw}\\b`, 'i').test(lower) || lower.includes(kw));
  const hasCredit = creditKeywords.some((kw) => new RegExp(`\\b${kw}\\b`, 'i').test(lower) || lower.includes(kw));

  if (hasRepay && !hasCredit) return 'repayment';
  if (hasCredit && !hasRepay) return 'credit';

  // If text says "paid ... credit" or "settled credit", it's repayment
  if (lower.includes('paid') || lower.includes('cleared') || lower.includes('received') || lower.includes('settled')) {
    return 'repayment';
  }
  if (lower.includes('add') || lower.includes('credit') || lower.includes('udhar') || lower.includes('kadan')) {
    return 'credit';
  }

  return undefined;
}

/**
 * Smart customer matching against customer database.
 * Supports exact name, first/last name, phone number, and partial transliterated variations.
 */
export function matchCustomer(
  text: string,
  customers: Customer[]
): {
  matched?: Customer;
  ambiguous?: Customer[];
  extractedName?: string;
} {
  const lower = text.toLowerCase();

  // 1. Phone number match
  const phoneDigits = text.replace(/\D/g, '');
  if (phoneDigits.length >= 5) {
    const phoneMatches = customers.filter((c) => c.phone.replace(/\D/g, '').includes(phoneDigits));
    if (phoneMatches.length === 1) {
      return { matched: phoneMatches[0], extractedName: phoneMatches[0].name };
    }
  }

  // Common Indian script representations for sample customers
  const NAME_ALIASES: Record<string, string[]> = {
    'c-1': ['sharma', 'ramesh', 'சர்மா', 'ரமேஷ்', 'शर्मा', 'रमेश'],
    'c-2': ['meena', 'மீனா', 'मीना'],
    'c-3': ['suresh', 'சுரேஷ்', 'सुरेश'],
    'c-4': ['patel', 'rajesh', 'படேல்', 'ராஜேஷ்', 'पटेल', 'राजेश'],
    'c-5': ['anitha', 'அனிதா', 'अनिता', 'अनीता'],
    'c-6': ['vikram', 'விக்ரம்', 'विक्रम']
  };

  // 2. Direct name match in text (including script aliases)
  const directMatches = customers.filter((c) => {
    const fullName = c.name.toLowerCase();
    const parts = fullName.split(' ').map((p) => p.toLowerCase());
    const aliases = (NAME_ALIASES[c.id] || []).map((a) => a.toLowerCase());
    const allTokens = [...parts, ...aliases];

    // Check if full name or any token matches directly
    if (lower.includes(fullName)) return true;
    return allTokens.some((token) => token.length >= 2 && lower.includes(token));
  });

  if (directMatches.length === 1) {
    return {
      matched: directMatches[0],
      extractedName: directMatches[0].name
    };
  }

  if (directMatches.length > 1) {
    return {
      ambiguous: directMatches,
      extractedName: directMatches[0].name.split(' ')[0]
    };
  }

  // 3. Indian Language Suffix stripping
  // In Tamil: சர்மாவுக்கு (Sharma-vukku), சர்மாகிட்ட (Sharma-kitta)
  // In Hindi: शर्मा को (Sharma-ko), शर्मा ने (Sharma-ne), शर्मा का (Sharma-ka)
  const tamilSuffixes = ['வுக்கு', 'க்கு', 'கிட்ட', 'இடம்', 'யிடம்', 'வடம்', 'ku', 'ukku'];
  const hindiSuffixes = [' को', ' ने', ' का', ' के', ' की', ' से', 'ko', 'ne', 'ka', 'ke', 'se'];

  for (const c of customers) {
    const parts = c.name.split(' ').map((p) => p.toLowerCase());
    const aliases = (NAME_ALIASES[c.id] || []).map((a) => a.toLowerCase());
    const candidateRoots = [...parts, ...aliases];

    for (const root of candidateRoots) {
      for (const suff of tamilSuffixes) {
        if (lower.includes(root + suff)) {
          return { matched: c, extractedName: c.name };
        }
      }
      for (const suff of hindiSuffixes) {
        if (lower.includes(root + suff)) {
          return { matched: c, extractedName: c.name };
        }
      }
    }
  }

  // 4. Preposition patterns: "to [Name]", "for [Name]", "from [Name]", "[Name] paid", "[Name] credit"
  const patterns = [
    /(?:to|from|for|of|with)\s+([A-Za-z\u0900-\u097F\u0B80-\u0BFF]+)/i,
    /([A-Za-z\u0900-\u097F\u0B80-\u0BFF]+)\s+(?:paid|gave|cleared|credit|balance|account|ko|se|ne|ka|ke|ku|ukku)/i
  ];

  for (const pat of patterns) {
    const match = text.match(pat);
    if (match && match[1]) {
      const candidate = match[1].toLowerCase();
      // Skip common functional words
      if (['credit', 'rupees', 'rs', 'add', 'last', 'what', 'show', 'the', 'my', 'today', 'aaj', 'inru'].includes(candidate)) {
        continue;
      }

      const candidateMatches = customers.filter((c) =>
        c.name.toLowerCase().includes(candidate)
      );

      if (candidateMatches.length === 1) {
        return {
          matched: candidateMatches[0],
          extractedName: candidateMatches[0].name
        };
      }
      if (candidateMatches.length > 1) {
        return {
          ambiguous: candidateMatches,
          extractedName: candidate
        };
      }
      return {
        extractedName: match[1]
      };
    }
  }

  return {};
}

/**
 * Main Kirana NLU parser translating raw speech into structured ledger actions.
 */
export function parseVoiceCommand(
  rawTranscript: string,
  customers: Customer[]
): ParsedVoiceCommand {
  const text = rawTranscript.trim();

  // Check for Empty or Unclear
  if (!text || text.length < 2) {
    return {
      intent: 'unknown',
      rawText: text,
      missingFields: [],
      confidence: 0,
      explanation: 'Could not detect clear words. Please try speaking again.'
    };
  }

  // 1. Check Today's Credit Given Query
  if (isTodayCreditQuery(text)) {
    return {
      intent: 'ask_today_credit',
      rawText: text,
      missingFields: [],
      confidence: 0.95,
      explanation: 'Checking total credit sales given today.'
    };
  }

  // 2. Check Today's Repayment Collected Query
  if (isTodayRepaymentQuery(text)) {
    return {
      intent: 'ask_today_repayment',
      rawText: text,
      missingFields: [],
      confidence: 0.95,
      explanation: 'Checking total repayments collected today.'
    };
  }

  const { matched, ambiguous, extractedName } = matchCustomer(text, customers);

  // 3. Balance Query
  if (isBalanceQuery(text)) {
    const missing: ('customer' | 'amount' | 'transactionType')[] = [];
    if (!matched && !extractedName && !ambiguous?.length) {
      missing.push('customer');
    }

    return {
      intent: 'ask_balance',
      rawText: text,
      customerName: matched ? matched.name : extractedName,
      customerId: matched?.id,
      matchedCustomer: matched,
      ambiguousCustomers: ambiguous,
      missingFields: missing,
      confidence: matched ? 0.95 : 0.7,
      explanation: matched
        ? `Checking balance for ${matched.name}.`
        : 'Which customer would you like to check?'
    };
  }

  // 4. History Query
  const historyCheck = isHistoryQuery(text);
  if (historyCheck.isHistory) {
    const missing: ('customer' | 'amount' | 'transactionType')[] = [];
    if (!matched && !extractedName && !ambiguous?.length) {
      missing.push('customer');
    }

    return {
      intent: 'ask_history',
      rawText: text,
      customerName: matched ? matched.name : extractedName,
      customerId: matched?.id,
      matchedCustomer: matched,
      ambiguousCustomers: ambiguous,
      historyLimit: historyCheck.count || 3,
      missingFields: missing,
      confidence: matched ? 0.95 : 0.7,
      explanation: matched
        ? `Showing last ${historyCheck.count || 3} transactions for ${matched.name}.`
        : 'Which customer account history should I open?'
    };
  }

  // 5. Transaction Command (Credit or Repayment)
  const amount = extractAmount(text);
  const txType = detectTransactionType(text);

  const missingFields: ('customer' | 'amount' | 'transactionType')[] = [];
  if (!matched && !extractedName && !ambiguous?.length) {
    missingFields.push('customer');
  }
  if (!amount) {
    missingFields.push('amount');
  }
  if (!txType) {
    missingFields.push('transactionType');
  }

  if (amount !== undefined || txType !== undefined || matched !== undefined) {
    let explanation = '';
    if (missingFields.length === 0 && matched && amount && txType) {
      const typeLabel = txType === 'credit' ? 'credit sale' : 'repayment';
      explanation = `Add ₹${amount} ${typeLabel} for ${matched.name}.`;
    } else if (missingFields.includes('amount')) {
      explanation = `Understood customer ${matched ? matched.name : (extractedName || 'account')}, but what is the amount?`;
    } else if (missingFields.includes('customer')) {
      explanation = `Understood ₹${amount || ''}, but which customer is this for?`;
    } else if (missingFields.includes('transactionType')) {
      explanation = `Understood ₹${amount} for ${matched?.name || extractedName}, but is this a Credit Sale or a Repayment?`;
    }

    return {
      intent: 'create_transaction',
      rawText: text,
      customerName: matched ? matched.name : extractedName,
      customerId: matched?.id,
      matchedCustomer: matched,
      ambiguousCustomers: ambiguous,
      amount,
      transactionType: txType,
      missingFields,
      confidence: missingFields.length === 0 ? 0.92 : 0.6,
      explanation
    };
  }

  return {
    intent: 'unknown',
    rawText: text,
    missingFields: [],
    confidence: 0.1,
    explanation: 'Could not determine the transaction or account query. Please try speaking again.'
  };
}
