import React, { useRef, useState } from 'react';
import { useLedger } from '../context/LedgerContext';
import { SUPPORTED_LANGUAGES } from '../data/sampleData';
import { SupportedLanguage } from '../types';
import {
  Globe,
  Mic,
  Volume2,
  VolumeX,
  FileSpreadsheet,
  FileJson,
  Upload,
  Download,
  RotateCcw,
  ShieldCheck,
  Keyboard,
  CheckCircle2,
  AlertCircle,
  Play,
  DownloadCloud
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const {
    language,
    setLanguage,
    audioFeedbackEnabled,
    toggleAudioFeedback,
    isSpeechRecognitionSupported,
    isSpeechSynthesisSupported,
    hasVoiceForCurrentLanguage,
    speakText,
    exportToCsv,
    exportBackupJson,
    importBackupJson,
    resetAllData,
    customers,
    transactions,
    canInstallPwa,
    promptInstallPwa,
    t
  } = useLedger();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingJson, setPendingJson] = useState<string | null>(null);
  const [showConfirmRestore, setShowConfirmRestore] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setPendingJson(content);
        setShowConfirmRestore(true);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmRestore = () => {
    if (pendingJson) {
      importBackupJson(pendingJson);
      setPendingJson(null);
      setShowConfirmRestore(false);
    }
  };

  const handleTestVoice = () => {
    const testPhrases: Record<SupportedLanguage, string> = {
      'en-IN': 'Verity kirana credit ledger voice output is working properly.',
      'ta-IN': 'வெரிட்டி கிரானா கடன் கணக்கு ஏட்டின் குரல் வெளியீடு சரியாக இயங்குகிறது.',
      'hi-IN': 'वेरीटी किराना बहीखाता की वॉइस आउटपुट सेवा ठीक से कार्य कर रही है।'
    };
    speakText(testPhrases[language]);
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-12 max-w-5xl mx-auto">
      {/* Brand & Page Header */}
      <div className="bg-white rounded-2xl p-5 sm:p-7 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-base shadow-xs border border-slate-800">
              <span className="text-emerald-400 font-serif">V</span>
            </div>
            <span className="font-bold text-base tracking-tight text-slate-900">
              Verity
            </span>
            <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-emerald-200/60 uppercase tracking-wider">
              Kirana
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {t('settings.pageTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            {t('settings.pageSubtitle')}
          </p>
        </div>

        {canInstallPwa && (
          <button
            onClick={promptInstallPwa}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-all active:scale-95"
          >
            <DownloadCloud className="w-4 h-4 text-emerald-200" />
            <span>{t('nav.installApp')}</span>
          </button>
        )}
      </div>

      {/* 1. Language & Script Selector */}
      <section className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-200/60">
            <Globe className="w-5 h-5 text-emerald-700" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t('settings.languageSectionTitle')}
            </h2>
            <p className="text-xs text-slate-500">
              {t('settings.languageSectionDesc')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = language === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/50 shadow-xs ring-1 ring-emerald-600'
                    : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-base text-slate-900">
                    {lang.nativeName}
                  </span>
                  {isSelected && (
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
                  )}
                </div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">
                  {lang.name}
                </div>
                <div className="text-[11px] text-slate-400 mt-2 italic line-clamp-1">
                  “{lang.samplePhrase}”
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Voice & Speech Engine Diagnostics */}
      <section className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center border border-teal-200/60">
            <Mic className="w-5 h-5 text-teal-700" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t('settings.voiceSectionTitle')}
            </h2>
            <p className="text-xs text-slate-500">
              {t('settings.voiceSectionDesc')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* STT Status */}
          <div className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/60 flex items-start justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('settings.sttEngineStatus')}
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1 flex items-center gap-2">
                {isSpeechRecognitionSupported ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Web Speech API Active</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>Text Fallback Active</span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {isSpeechRecognitionSupported
                  ? 'Browser supports continuous voice recognition for selected language.'
                  : 'Speech recognition unavailable in this browser; fast text entry is ready.'}
              </p>
            </div>
          </div>

          {/* TTS Status */}
          <div className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/60 flex items-start justify-between">
            <div className="w-full">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('settings.ttsEngineStatus')}
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1 flex items-center gap-2">
                {isSpeechSynthesisSupported && hasVoiceForCurrentLanguage ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Native Voice Available</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>Visible Text Response</span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {hasVoiceForCurrentLanguage
                  ? 'Voice synthesis configured for natural pronunciation.'
                  : 'System voice absent for this language; responses display as visible text.'}
              </p>

              {/* Voice Test Button */}
              <button
                onClick={handleTestVoice}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold shadow-2xs transition-all active:scale-95"
              >
                <Play className="w-3.5 h-3.5 text-emerald-700" />
                <span>{t('settings.testVoiceBtn')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Audio Feedback Toggle */}
        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {t('settings.audioFeedbackTitle')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('settings.audioFeedbackDesc')}
            </p>
          </div>
          <button
            onClick={toggleAudioFeedback}
            className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
              audioFeedbackEnabled
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900 shadow-xs'
                : 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {audioFeedbackEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-emerald-700" />
                <span>Audio Feedback Enabled</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" />
                <span>Audio Feedback Muted</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* 3. Data Management & Backups */}
      <section className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center border border-slate-200">
            <ShieldCheck className="w-5 h-5 text-slate-700" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t('settings.dataManagementTitle')}
            </h2>
            <p className="text-xs text-slate-500">
              {t('settings.dataManagementDesc')}
            </p>
          </div>
        </div>

        {/* Export & Import Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* CSV Export */}
          <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center mb-3">
                <FileSpreadsheet className="w-5 h-5 text-emerald-700" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">{t('backupRestore.exportCsvBtn')}</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Download your full kirana ledger as a spreadsheet-compatible `.csv` file for Microsoft Excel, Google Sheets, or Apple Numbers.
              </p>
              <div className="mt-2 text-[11px] font-semibold text-slate-400">
                {transactions.length} records • {customers.length} accounts
              </div>
            </div>
            <button
              onClick={exportToCsv}
              className="mt-4 w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>{t('backupRestore.exportCsvBtn')}</span>
            </button>
          </div>

          {/* JSON Backup & Restore */}
          <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center mb-3">
                <FileJson className="w-5 h-5 text-blue-700" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">{t('backupRestore.exportJsonBtn')}</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Save a complete backup snapshot of all customer balances and transaction history, or restore from a previously saved JSON file.
              </p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                onClick={exportBackupJson}
                className="py-2.5 px-3 bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-2xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Restore JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          </div>
        </div>

        {/* Local Storage Privacy Notice */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
          <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>{t('backupRestore.storageInfoTitle')}</span>
          </div>
          <p>{t('backupRestore.storageInfoDesc')}</p>
        </div>

        {/* Reset Demo Data */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-rose-800">
              {t('backupRestore.dangerZone')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('backupRestore.resetDemoDataDesc')}
            </p>
          </div>
          <button
            onClick={() => setShowConfirmReset(true)}
            className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('backupRestore.resetDemoDataBtn')}</span>
          </button>
        </div>
      </section>

      {/* 4. Accessibility & Keyboard Shortcuts */}
      <section className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center border border-amber-200/60">
            <Keyboard className="w-5 h-5 text-amber-700" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t('settings.accessibilityTitle')}
            </h2>
            <p className="text-xs text-slate-500">
              {t('settings.accessibilityDesc')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 pt-1">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
            <span>Speak / Record Transaction</span>
            <kbd className="px-2 py-1 bg-white border border-slate-300 rounded font-mono font-bold text-slate-800 shadow-2xs">
              Space
            </kbd>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
            <span>Close Modal / Cancel Action</span>
            <kbd className="px-2 py-1 bg-white border border-slate-300 rounded font-mono font-bold text-slate-800 shadow-2xs">
              Esc
            </kbd>
          </div>
        </div>
      </section>

      {/* Confirmation Modal for JSON Restore */}
      {showConfirmRestore && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200">
            <h3 className="text-lg font-extrabold text-slate-900">
              {t('backupRestore.importConfirmTitle')}
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              {t('backupRestore.importConfirmDesc')}
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                onClick={() => {
                  setShowConfirmRestore(false);
                  setPendingJson(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleConfirmRestore}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs"
              >
                {t('common.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Demo Reset */}
      {showConfirmReset && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200">
            <h3 className="text-lg font-extrabold text-rose-950">
              {t('backupRestore.dangerZone')}
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              {t('errors.resetConfirmPrompt')}
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                onClick={() => setShowConfirmReset(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={() => {
                  resetAllData();
                  setShowConfirmReset(false);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-700 hover:bg-rose-800 text-white shadow-xs"
              >
                {t('common.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
