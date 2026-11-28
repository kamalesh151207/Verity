import { SupportedLanguage } from '../../types';

export class VoiceSynthesisService {
  private isSpeaking = false;
  private currentLanguage: SupportedLanguage = 'en-IN';
  private lastSpokenText: string | null = null;
  private lastSpokenLang: SupportedLanguage | null = null;
  private voicesLoaded = false;

  constructor() {
    this.initVoices();
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  private initVoices(): void {
    if (!this.isSupported()) return;
    try {
      const load = () => {
        const v = window.speechSynthesis.getVoices();
        if (v && v.length > 0) {
          this.voicesLoaded = true;
        }
      };
      load();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = () => {
          load();
        };
      }
    } catch (e) {
      console.warn('Voice loading error:', e);
    }
  }

  public setLanguage(lang: SupportedLanguage): void {
    if (this.currentLanguage !== lang) {
      this.stop(); // Stop ongoing speech if language switches!
    }
    this.currentLanguage = lang;
  }

  public getMatchedVoice(lang: SupportedLanguage): SpeechSynthesisVoice | undefined {
    if (!this.isSupported()) return undefined;
    try {
      const voices = window.speechSynthesis.getVoices();
      if (!voices || voices.length === 0) return undefined;

      const normLang = lang.toLowerCase().replace('_', '-');

      if (normLang.startsWith('ta')) {
        // Find Tamil voice
        const taVoice = voices.find(
          (v) =>
            v.lang.toLowerCase().startsWith('ta') ||
            v.lang.toLowerCase().replace('_', '-').startsWith('ta') ||
            v.name.toLowerCase().includes('tamil')
        );
        return taVoice;
      }

      if (normLang.startsWith('hi')) {
        // Find Hindi voice
        const hiVoice = voices.find(
          (v) =>
            v.lang.toLowerCase().startsWith('hi') ||
            v.lang.toLowerCase().replace('_', '-').startsWith('hi') ||
            v.name.toLowerCase().includes('hindi')
        );
        return hiVoice;
      }

      // English
      const enInVoice = voices.find(
        (v) =>
          v.lang.toLowerCase() === 'en-in' ||
          v.lang.toLowerCase().replace('_', '-') === 'en-in' ||
          (v.lang.toLowerCase().startsWith('en') && v.name.toLowerCase().includes('india'))
      );
      if (enInVoice) return enInVoice;

      return voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    } catch (e) {
      return undefined;
    }
  }

  public hasVoiceForLanguage(lang: SupportedLanguage): boolean {
    if (!this.isSupported()) return false;
    return Boolean(this.getMatchedVoice(lang));
  }

  public speak(
    text: string,
    lang?: SupportedLanguage,
    onEnd?: () => void,
    onError?: (reason: string) => void
  ): boolean {
    if (!this.isSupported()) {
      onError?.('speech_synthesis_unsupported');
      onEnd?.();
      return false;
    }

    const targetLang = lang || this.currentLanguage;

    // Check if voice exists for the target language.
    // If Tamil or Hindi is selected but no voice exists on this machine,
    // DO NOT speak English by default! Report voice_unavailable and show text.
    const matchedVoice = this.getMatchedVoice(targetLang);
    if (!matchedVoice && targetLang !== 'en-IN') {
      console.warn(`[Verity Audio] No voice installed in this browser for ${targetLang}. Showing text response instead.`);
      this.isSpeaking = false;
      onError?.('voice_unavailable_for_language');
      onEnd?.();
      return false;
    }

    try {
      // Prevent overlapping speech: stop previous utterance
      this.stop();

      this.lastSpokenText = text;
      this.lastSpokenLang = targetLang;

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = targetLang;
      utterance.rate = 0.95; // Clear kirana store conversational pace
      utterance.pitch = 1.0;

      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => {
        this.isSpeaking = true;
      };

      utterance.onend = () => {
        this.isSpeaking = false;
        onEnd?.();
      };

      utterance.onerror = (e) => {
        this.isSpeaking = false;
        console.warn('SpeechSynthesis error:', e);
        onError?.(e.error || 'speech_synthesis_failed');
      };

      window.speechSynthesis.speak(utterance);
      return true;
    } catch (e) {
      console.warn('Failed to speak text:', e);
      this.isSpeaking = false;
      onError?.('speech_synthesis_exception');
      onEnd?.();
      return false;
    }
  }

  public replay(onEnd?: () => void, onError?: (reason: string) => void): boolean {
    if (this.lastSpokenText && this.lastSpokenLang) {
      return this.speak(this.lastSpokenText, this.lastSpokenLang, onEnd, onError);
    }
    return false;
  }

  public stop(): void {
    if (!this.isSupported()) return;
    try {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
    } catch (e) {
      // Ignore
    }
  }

  public getIsSpeaking(): boolean {
    return this.isSpeaking;
  }

  public getLastSpokenText(): string | null {
    return this.lastSpokenText;
  }

  public getLastSpokenLang(): SupportedLanguage | null {
    return this.lastSpokenLang;
  }
}

export const voiceSynthesis = new VoiceSynthesisService();
