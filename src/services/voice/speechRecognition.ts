import { SupportedLanguage } from '../../types';

// Browser Web Speech API SpeechRecognition interface declaration
interface IWindow extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

export interface SpeechRecognitionCallbacks {
  onStart?: () => void;
  onInterimResult?: (transcript: string) => void;
  onFinalResult?: (transcript: string) => void;
  onError?: (errorMessage: string, isPermissionError: boolean) => void;
  onEnd?: () => void;
}

export class VoiceRecognitionService {
  private recognition: any = null;
  private isListening = false;
  private language: SupportedLanguage = 'en-IN';
  private callbacks: SpeechRecognitionCallbacks = {};

  constructor() {
    this.initRecognition();
  }

  public isSupported(): boolean {
    const win = window as unknown as IWindow;
    return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
  }

  private initRecognition(): boolean {
    if (typeof window === 'undefined') return false;
    const win = window as unknown as IWindow;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      return false;
    }

    try {
      this.recognition = new SpeechRec();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.maxAlternatives = 3;
      this.recognition.lang = this.language;

      this.recognition.onstart = () => {
        this.isListening = true;
        this.callbacks.onStart?.();
      };

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            finalTranscript += item[0].transcript;
          } else {
            interimTranscript += item[0].transcript;
          }
        }

        if (interimTranscript && this.callbacks.onInterimResult) {
          this.callbacks.onInterimResult(interimTranscript.trim());
        }

        if (finalTranscript && this.callbacks.onFinalResult) {
          this.callbacks.onFinalResult(finalTranscript.trim());
        }
      };

      this.recognition.onerror = (event: any) => {
        this.isListening = false;
        const err = event.error;
        let userMessage = 'Could not catch that. Please speak clearly and try again.';
        let isPermission = false;

        if (err === 'not-allowed' || err === 'service-not-allowed') {
          userMessage = 'Microphone permission was denied. Please allow microphone access or use the text box below.';
          isPermission = true;
        } else if (err === 'no-speech') {
          userMessage = 'No voice detected. Please tap the microphone and speak again.';
        } else if (err === 'audio-capture') {
          userMessage = 'No microphone was found on this device.';
        } else if (err === 'network') {
          userMessage = 'Speech recognition network error. You can still type the command below.';
        } else if (err === 'aborted') {
          userMessage = 'Speech listening was cancelled.';
        }

        this.callbacks.onError?.(userMessage, isPermission);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        this.callbacks.onEnd?.();
      };

      return true;
    } catch (e) {
      console.warn('SpeechRecognition initialization error:', e);
      return false;
    }
  }

  public setLanguage(lang: SupportedLanguage) {
    this.language = lang;
    if (this.recognition) {
      this.recognition.lang = lang;
    }
  }

  public startListening(callbacks: SpeechRecognitionCallbacks): boolean {
    this.callbacks = callbacks;

    if (!this.recognition) {
      const initialized = this.initRecognition();
      if (!initialized) {
        callbacks.onError?.(
          'Voice speech recognition is not supported in this browser. Please use Google Chrome, Edge, or use text entry.',
          false
        );
        return false;
      }
    }

    if (this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Ignore
      }
    }

    try {
      this.recognition.lang = this.language;
      this.recognition.start();
      return true;
    } catch (err: any) {
      console.warn('Error starting speech recognition:', err);
      // Sometimes start is called when already started
      callbacks.onError?.('Could not start microphone. Please try again.', false);
      return false;
    }
  }

  public stopListening(): void {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Ignore
      }
    }
    this.isListening = false;
  }

  public abort(): void {
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch (e) {
        // Ignore
      }
    }
    this.isListening = false;
  }

  public getIsListening(): boolean {
    return this.isListening;
  }
}

export const voiceRecognition = new VoiceRecognitionService();
