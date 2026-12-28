import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { VoiceService, RecognitionHandle } from '../../../core/voice/voice.service';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';
import { ToastService } from '../../shared/toast/toast.service';

@Component({
  selector: 'app-voice-recorder',
  standalone: true,
  imports: [IconComponent],
  template: `
    <button
      type="button"
      class="icon-btn focus-ring p-2 relative"
      [class.is-active]="recording()"
      (click)="toggle()"
      [attr.aria-label]="recording() ? 'Stop recording' : 'Start voice input'"
      [attr.aria-pressed]="recording()"
    >
      @if (recording()) {
        <span class="recording-pulse absolute inset-0 rounded-[var(--radius-md)]"></span>
      }
      <app-icon [icon]="recording() ? Icons.micOff : Icons.mic" [size]="18" />
    </button>
  `,
})
export class VoiceRecorderComponent {
  @Output() interim = new EventEmitter<string>();
  @Output() finalTranscript = new EventEmitter<string>();

  private readonly voiceService = inject(VoiceService);
  private readonly toast = inject(ToastService);
  protected readonly Icons = Icons;
  protected readonly recording = signal(false);
  private handle: RecognitionHandle | null = null;

  toggle(): void {
    if (this.recording()) {
      this.handle?.stop();
      return;
    }
    if (!this.voiceService.recognitionSupported) {
      this.toast.error('Speech recognition isn’t supported in this browser. Try Chrome or Edge.');
      return;
    }
    this.recording.set(true);
    this.handle = this.voiceService.startRecognition({
      onInterim: (text) => this.interim.emit(text),
      onResult: (text) => {
        this.recording.set(false);
        this.finalTranscript.emit(text);
      },
      onError: (message) => {
        this.recording.set(false);
        this.toast.error(message);
      },
    });
  }
}
