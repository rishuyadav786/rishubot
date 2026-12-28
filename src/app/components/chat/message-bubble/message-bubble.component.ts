import { Component, EventEmitter, Output, computed, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatMessage } from '../../../core/models/message.model';
import { ResponseRendererComponent } from '../../responses/response-renderer/response-renderer.component';
import { TypingIndicatorComponent } from '../typing-indicator/typing-indicator.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';
import { ChatStore } from '../../../core/stores/chat.store';
import { SettingsStore } from '../../../core/stores/settings.store';
import { VoiceService } from '../../../core/voice/voice.service';
import { ToastService } from '../../shared/toast/toast.service';

@Component({
  selector: 'app-message-bubble',
  standalone: true,
  imports: [FormsModule, DatePipe, ResponseRendererComponent, TypingIndicatorComponent, IconComponent],
  templateUrl: './message-bubble.component.html',
})
export class MessageBubbleComponent {
  readonly message = input.required<ChatMessage>();
  readonly isLast = input(false);
  @Output() editSubmitted = new EventEmitter<string>();

  protected readonly chatStore = inject(ChatStore);
  protected readonly settingsStore = inject(SettingsStore);
  protected readonly voice = inject(VoiceService);
  private readonly toast = inject(ToastService);

  protected readonly Icons = Icons;
  protected readonly editing = signal(false);
  protected readonly editValue = signal('');
  protected readonly copied = signal(false);

  protected readonly isUser = computed(() => this.message().role === 'user');
  protected readonly isSpeaking = computed(() => this.voice.speakingMessageId() === this.message().id);

  startEdit(): void {
    this.editValue.set(this.message().content);
    this.editing.set(true);
  }

  cancelEdit(): void {
    this.editing.set(false);
  }

  submitEdit(): void {
    const value = this.editValue().trim();
    if (value) this.chatStore.editMessage(this.message().id, value);
    this.editing.set(false);
  }

  async copy(): Promise<void> {
    await navigator.clipboard.writeText(this.message().content);
    this.copied.set(true);
    this.toast.success('Copied to clipboard');
    setTimeout(() => this.copied.set(false), 1600);
  }

  regenerate(): void {
    this.chatStore.regenerate(this.message().id);
  }

  continue(): void {
    this.chatStore.continueMessage(this.message().id);
  }

  like(value: 'up' | 'down'): void {
    this.chatStore.toggleLike(this.message().id, value);
  }

  async share(): Promise<void> {
    await navigator.clipboard.writeText(this.message().content);
    this.toast.show('Sharing isn’t connected to a backend yet — copied this message instead.');
  }

  toggleSpeak(): void {
    this.voice.speak(this.message().id, this.message().content);
  }
}
