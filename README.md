# Verity — Complete UI/UX Rebuild: Voice-First Kirana Credit Ledger

> **An intelligent, multilingual, voice-first credit ledger built for small Indian kirana shop counters.**  
> Built with React 18, TypeScript, Vite, Tailwind CSS, and the W3C Web Speech API.

---

## 1. Product Overview & Redesigned UI/UX

Verity is designed for busy Indian kirana store counters where shopkeepers manage goods, weigh provisions, and handle cash transactions simultaneously. Typing names and numbers on complex digital screens is slow and prone to errors.

### The Calm Fintech Design System
- **Surfaces & Atmosphere:** Clean, softly tinted canvas (`#f8fafc`) with crisp white cards (`#ffffff`), subtle borders (`border-slate-200/90`), and restrained shadows (`shadow-xs` / `shadow-sm`).
- **Typography & Indian Scripts:** Relaxed line-heights for Latin (`Plus Jakarta Sans`), Tamil (`Noto Sans Tamil`), and Devanagari (`Noto Sans Devanagari`), completely eliminating conjunct clipping and text overlap.
- **Accents:** Emerald/Teal (`#047857`) for primary business actions, deep charcoal/navy (`#0f172a`) for readable text, soft rose for credit sales (`उधार / கடன்`), and emerald for repayments (`जमा / வரவு`).
- **No Decoration Clutter:** Zero heavy gradients, glassmorphism, or distracting decorative charts. Every screen and card answers a critical question or supports immediate action.
- **Instagram-Style Bottom Navigation:** Fixed frosted bottom navigation bar featuring the 5 primary destinations (Home, Customers, prominent center Voice/Add action, History, Reports), with safe-area insets (`env(safe-area-inset-bottom)`), keyboard auto-collapse, and browser history (`popstate`) back navigation support.
- **Header-Free Clean Canvas:** The top navigation bar has been removed completely, allowing page content to move upward naturally with zero unused whitespace. Settings is accessible via a standalone gear control placed at the top-right of page headings across all screens.

---

## 2. Information Architecture (5 Core Destinations)

The application is structured around the shopkeeper's most frequent daily tasks:

1. **Home (`dashboard`):**
   - Answers the 4 essential questions immediately:
     1. *How much credit is currently outstanding?* (Hero metric with debtor count)
     2. *How much was collected today?* (Repayments received today)
     3. *What are the most recent transactions?* (Chronological stream with previous ➔ new balances)
     4. *How can I record a transaction quickly?* (Prominent "Speak to Verity" action + Quick buttons)
   - Quick action shortcuts: **+ Add Credit**, **✓ Record Repayment**, **🔍 Find Customer**.
   - Contextual spoken suggestion chips tailored to the active language.
   - Highest Outstanding Accounts (Top Debtors) overview for rapid follow-up.

2. **Customers (`customers`):**
   - Prominent search bar with real-time filtering across names and phone numbers.
   - Filter chips: **All**, **Owes Credit**, **Settled / Cleared**.
   - Responsive customer cards with balance badges and 1-tap shortcuts (`+ Credit`, `- Pay`, `View Ledger`).
   - Customer Detail View: full customer profile, complete ledger timeline, and polite WhatsApp/SMS payment reminder generator with audio readout preview.
   - Smart Add Customer Modal with live duplicate detection.

3. **Transactions (`history`):**
   - Dual financial performance banner: Total Credit Sales Recorded vs. Total Repayments Collected.
   - Search by customer name, note, or transaction type (Credit Sales, Repayments, Reversals).
   - Safe **Undo / Reverse** flow: two-step confirmation creating an offsetting transaction and safely recalculating balances.

4. **Reports (`summary`):**
   - Date picker with instant **Today** and **Yesterday** quick buttons.
   - 4 verified financial metrics: Credit Given, Repayments Collected, Net Cash Impact, and Total Shop Outstanding.
   - Detailed ledger breakdown of all activity on the selected date.

5. **Settings (`settings` / `backup`):**
   - **Language & Script:** Instant switching across English (`en-IN`), தமிழ் (`ta-IN`), and हिन्दी (`hi-IN`).
   - **Voice & Speech Engine Status:** Live Web Speech API diagnostics (STT and TTS status, detected voice pack name, and an interactive **Test Voice Output** button).
   - **Sound Feedback:** Global toggle for audible confirmations and click feedback.
   - **Data Management & Backups:** CSV export for Excel/Google Sheets, full JSON backup download, JSON restore with schema validation, and reset to sample demo data.
   - **LocalStorage Transparency:** Clear disclosure explaining local client-side persistence.
   - **Accessibility & Shortcuts:** Keyboard guide (<kbd>Space</kbd> to speak, <kbd>Esc</kbd> to dismiss).

---

## 3. Fast, Low-Friction Transaction Flow

```
[Tap "Speak" or Press Space] ──► [Speak or Type] ──► [Live NLU Transcript & Parsed Chips]
                                                               │
                                                               ▼
[Updated Balance & Success] ◄── [Explicit Confirmation] ◄── [Preview: Previous ➔ New Balance]
```

1. **One-Handed Mobile Reach:** Dedicated elevated central microphone action on phone bottom navigation.
2. **Explicit Confirmation Card:** Spoken prompt read aloud in the user's active language with visible **Replay Audio** and **Stop Speaking** controls.
3. **Financial Trajectory:** Clear display of `Previous Balance (₹...) ➔ Resulting Balance (₹...)`.
4. **Safety & Zero Phantom Saves:** Explicit **Confirm & Save**, **Edit Details**, or **Cancel** options. Accidental double-tap debounce lock prevents duplicate records.
5. **Instant Text Fallback:** Fast text entry box is ready whenever voice recognition is unavailable or background noise is high.

---

## 4. Multilingual & Strict Same-Language Voice Engine

Verity guarantees strict language synchronization:
- English (`en-IN`): Speaks prompts, confirmations, and query answers in English.
- தமிழ் (`ta-IN`): Speaks prompts, confirmations, and query answers in Tamil.
- हिन्दी (`hi-IN`): Speaks prompts, confirmations, and query answers in Hindi.
- **Strict Same-Language Voice Guarantee:** If the user's browser or OS does not have a native Tamil or Hindi voice pack installed, Verity **never falls back to English TTS**. It surfaces a friendly localized notification and displays the text clearly on screen.
- **Audio Overlap Prevention:** Previous utterances are canceled before new audio starts, and speech immediately halts on language switching.

---

## 5. Quick Start & Startup Instructions

Verity is designed for zero-friction setup: **no `.env` file, database setup, or secret API keys are required**. The app is ready to run immediately.

### Option A: One-Command Docker Startup (Recommended)

Build and launch the application container with one command:

```bash
docker compose up --build
```

- **Mapped Port**: `3000:3000`
- **Application URL**: [http://localhost:3000](http://localhost:3000)
- **Container Networking**: Vite is configured with `host: '0.0.0.0'` and `strictPort: true` so the container strictly serves port 3000 without silent port fallbacks.

To stop the container:
```bash
docker compose down
```

---

### Option B: Local Node.js Development Workflow

#### Prerequisites
- Node.js (v18, v20, or v22)
- npm (v9+)

#### Installation & Startup
```bash
# Clone or navigate to the repository
cd VERITY

# Install dependencies (React 18, Vite 6, Tailwind CSS 3, Lucide React, Vitest)
npm install

# Start development server
npm run dev
```

The application will be accessible at:
```
http://localhost:3000
```

---

### Environment Variables & Zero-Config Guarantee

- Verity is an **offline-first, client-side application** utilizing the native W3C Web Speech API and browser LocalStorage.
- **No secret keys or `.env` files are required** for core functionality.
- A [.env.example](file:///.env.example) file is provided for reference with safe defaults (`PORT=3000`). If any optional environment variable is absent, safe fallbacks are used and startup is never blocked.

---

### Run Automated Tests
```bash
# Runs Vitest test suite (20 unit tests)
npm run test
```

### Production Build & Preview
```bash
# Type check and build optimized bundle
npm run build

# Preview production build locally on port 3000
npm run preview
```

---

## 6. Browser & Device Voice Compatibility Matrix

| Platform / Browser | Speech Recognition (STT) | Speech Synthesis (TTS) | Experience & Mitigations |
| :--- | :---: | :---: | :--- |
| **Google Chrome** (macOS, Windows, Android) | ✅ Full | ✅ Full | Optimal experience. Native recognition for Indian accents, Tamil, and Hindi. |
| **Microsoft Edge** (Windows, macOS) | ✅ Full | ✅ Full | High-quality Microsoft Natural Online voices available. |
| **Safari** (macOS, iOS) | ⚠️ Partial | ✅ Full | Microphone permission required on first tap. |
| **Firefox** (All platforms) | ❌ Unavailable | ✅ Full | STT disabled by default in Firefox. Verity detects this automatically and focuses the **Text-Entry Fallback**. |
| **Offline Mode** | ⚠️ Limited | ⚠️ Voice dependent | Browser STT requires cloud phonetic servers. When offline, Verity displays an offline indicator and enables the instant text fallback. |

---

## 7. Manual Test Checklist across Devices & Languages

### A. Responsive Viewports
- [ ] **Mobile Phone (320px – 390px):** Check bottom navigation bar (Home, Customers, elevated center Mic button, Transactions, Settings). Verify one-handed thumb reach, zero horizontal scroll, and clear bottom spacing.
- [ ] **Tablet (768px – 1024px):** Verify balanced 2-column grids for customer cards and transaction feeds in portrait and landscape.
- [ ] **Desktop / Laptop (1280px – 1440px):** Verify top navigation bar, floating desktop mic shortcut with <kbd>Space</kbd> key indicator, and side-by-side transaction feeds.

### B. Core Transaction & Financial Safety
- [ ] **Credit Sale:** Say or type *“Add 240 rupees credit to Sharma”*. Confirmation card displays `Previous Balance: ₹1,450 ➔ Resulting Balance: ₹1,690`. Tap **Confirm & Save**. Check balance is now ₹1,690.
- [ ] **Repayment:** Say or type *“Sharma paid 100 rupees”*. Balance drops from ₹1,690 to ₹1,590.
- [ ] **Edit Before Save:** Tap **Edit Details** on a pending draft. Change amount from 500 to 300. Tap **Update & Review**, then confirm.
- [ ] **Cancel:** Open transaction, tap **Cancel**. Verify ledger remains unchanged.
- [ ] **Undo / Reversal:** In **Transactions**, tap **Undo / Reverse** on a transaction. Confirm modal. Offsetting reversal entry is created and customer balance is restored accurately.

### C. Language Switching & Audio Controls
- [ ] **English ➔ Tamil:** Switch language to **தமிழ்**. Entire UI updates immediately to Tamil. Tap mic and say *“சர்மாவுக்கு 240 கடன்”*. Confirm spoken prompt is in Tamil.
- [ ] **Audio Playback:** Tap **"மீண்டும் பேசு" (Replay Audio)** to replay prompt. Tap **"நிறுத்து" (Stop Speaking)** while playing; audio cuts off immediately.
- [ ] **Tamil ➔ Hindi:** Switch to **हिन्दी**. UI updates to Hindi. Spoken response is strictly in Hindi.
- [ ] **Persistence:** Refresh the page. Verify the selected language remains active.
