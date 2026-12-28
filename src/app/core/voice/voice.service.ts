import { Injectable, signal } from '@angular/core';

export interface RecognitionHandlers {
  onInterim?: (text: string) => void;
  onResult: (text: string) => void;
  onError: (message: string) => void;
}

export interface RecognitionHandle {
  stop: () => void;
}

type SpeechRecognitionCtor = new () => any;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as any;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, 'code block omitted.')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_#>~]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim();
}

@Injectable({ providedIn: 'root' })
export class VoiceService {
  readonly speakingMessageId = signal<string | null>(null);
  readonly isPaused = signal(false);

  readonly recognitionSupported = typeof window !== 'undefined' && getRecognitionCtor() !== null;
  readonly synthesisSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  speak(messageId: string, text: string): void {
    if (!this.synthesisSupported) return;
    if (this.speakingMessageId() === messageId) {
      this.togglePause();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(stripMarkdownForSpeech(text));
    utterance.rate = 1;
    utterance.onend = () => {
      this.speakingMessageId.set(null);
      this.isPaused.set(false);
    };
    utterance.onerror = () => {
      this.speakingMessageId.set(null);
      this.isPaused.set(false);
    };
    this.speakingMessageId.set(messageId);
    this.isPaused.set(false);
    window.speechSynthesis.speak(utterance);
  }

  togglePause(): void {
    if (!this.synthesisSupported) return;
    if (this.isPaused()) {
      window.speechSynthesis.resume();
      this.isPaused.set(false);
    } else {
      window.speechSynthesis.pause();
      this.isPaused.set(true);
    }
  }

  stop(): void {
    if (!this.synthesisSupported) return;
    window.speechSynthesis.cancel();
    this.speakingMessageId.set(null);
    this.isPaused.set(false);
  }

  startRecognition(handlers: RecognitionHandlers): RecognitionHandle {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      handlers.onError('Speech recognition is not supported in this browser.');
      return { stop: () => {} };
    }
    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    let finalTranscript = '';

    recognition.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += transcript + ' ';
        else interim += transcript;
      }
      handlers.onInterim?.(finalTranscript + interim);
    };
    recognition.onerror = (event: any) => handlers.onError(event.error ?? 'Speech recognition error.');
    recognition.onend = () => handlers.onResult(finalTranscript.trim());

    recognition.start();
    return { stop: () => recognition.stop() };
  }
}
