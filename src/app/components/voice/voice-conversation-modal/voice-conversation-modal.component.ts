import { Component, EventEmitter, Output, computed, effect, inject, signal } from '@angular/core';
import { ModalComponent } from '../../shared/modal/modal.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';
import { ChatStore } from '../../../core/stores/chat.store';
import { VoiceService, RecognitionHandle } from '../../../core/voice/voice.service';
import { ToastService } from '../../shared/toast/toast.service';

type VoiceModeState = 'idle' | 'listening' | 'thinking' | 'speaking';

@Component({
  selector: 'app-voice-conversation-modal',
  standalone: true,
  imports: [ModalComponent, IconComponent],
  template: `
    <app-modal maxWidthClass="max-w-sm" (close)="handleClose()">
      <div class="p-8 flex flex-col items-center gap-5 text-center">
        <div
          class="w-28 h-28 rounded-full flex items-center justify-center transition-transform duration-300"
          [class.recording-pulse]="state() === 'listening'"
          [style.background]="'var(--accent-gradient)'"
          [style.transform]="state() === 'speaking' ? 'scale(1.06)' : 'scale(1)'"
        >
          <app-icon [icon]="stateIcon()" [size]="36" class="text-white" />
        </div>

        <p class="text-sm font-medium text-[var(--text-muted)]">{{ stateLabel() }}</p>

        @if (transcript()) {
          <p class="text-[15px] leading-relaxed min-h-[3em]">{{ transcript() }}</p>
        }

        <div class="flex items-center gap-3 mt-2">
          <button
            type="button"
            class="icon-btn focus-ring p-3.5 rounded-full border border-[var(--border)]"
            [class.is-active]="state() === 'listening'"
            (click)="toggleListening()"
            [disabled]="state() === 'thinking' || state() === 'speaking'"
            aria-label="Toggle microphone"
          >
            <app-icon [icon]="state() === 'listening' ? Icons.micOff : Icons.mic" [size]="20" />
          </button>
          <button
            type="button"
            class="icon-btn focus-ring p-3.5 rounded-full border border-[var(--border)]"
            style="color:#ef4444"
            (click)="handleClose()"
            aria-label="End voice conversation"
          >
            <app-icon [icon]="Icons.phoneOff" [size]="20" />
          </button>
        </div>
      </div>
    </app-modal>
  `,
})
export class VoiceConversationModalComponent {
  @Output() closed = new EventEmitter<void>();

  private readonly chatStore = inject(ChatStore);
  private readonly voiceService = inject(VoiceService);
  private readonly toast = inject(ToastService);

  protected readonly Icons = Icons;
  protected readonly state = signal<VoiceModeState>('idle');
  protected readonly transcript = signal('');
  private handle: RecognitionHandle | null = null;
  private wasStreaming = false;

  protected readonly stateLabel = computed(() => ({
    idle: 'Tap the mic to speak',
    listening: 'Listening…',
    thinking: 'Thinking…',
    speaking: 'Speaking…',
  })[this.state()]);

  protected readonly stateIcon = computed(() => (this.state() === 'speaking' ? Icons.volume2 : Icons.mic));

  constructor() {
    effect(() => {
      const streaming = this.chatStore.isStreaming();
      if (this.wasStreaming && !streaming && this.state() === 'thinking') {
        const last = this.chatStore.activeMessages().at(-1);
        if (last?.role === 'assistant' && last.content) {
          this.state.set('speaking');
          this.voiceService.speak(last.id, last.content);
        } else {
          this.state.set('idle');
        }
      }
      this.wasStreaming = streaming;
    });

    effect(() => {
      if (this.state() === 'speaking' && this.voiceService.speakingMessageId() === null) {
        this.state.set('idle');
      }
    });
  }

  toggleListening(): void {
    if (this.state() === 'listening') {
      this.handle?.stop();
      return;
    }
    if (!this.voiceService.recognitionSupported) {
      this.toast.error('Speech recognition isn’t supported in this browser.');
      return;
    }
    this.transcript.set('');
    this.state.set('listening');
    this.handle = this.voiceService.startRecognition({
      onInterim: (text) => this.transcript.set(text),
      onResult: (text) => {
        this.transcript.set(text);
        if (text.trim()) {
          this.state.set('thinking');
          this.chatStore.sendMessage(text.trim());
        } else {
          this.state.set('idle');
        }
      },
      onError: (message) => {
        this.state.set('idle');
        this.toast.error(message);
      },
    });
  }

  handleClose(): void {
    this.handle?.stop();
    this.voiceService.stop();
    this.closed.emit();
  }
}
