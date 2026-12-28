import { Component, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatStore } from '../../../core/stores/chat.store';
import { SettingsStore } from '../../../core/stores/settings.store';
import { UploadService } from '../../../core/api/upload.service';
import { validateFile, isImageFile } from '../../../core/utils/file-validation.util';
import { generateId } from '../../../core/utils/id.util';
import { PLACEHOLDER_MODELS } from '../../../core/models/agent.model';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';
import { PopoverComponent } from '../../shared/popover/popover.component';
import { AttachmentMenuComponent } from '../../attachments/attachment-menu/attachment-menu.component';
import { FilePreviewComponent, PendingAttachment } from '../../attachments/file-preview/file-preview.component';
import { CameraCaptureComponent } from '../../attachments/camera-capture/camera-capture.component';
import { VoiceRecorderComponent } from '../../voice/voice-recorder/voice-recorder.component';
import { VoiceConversationModalComponent } from '../../voice/voice-conversation-modal/voice-conversation-modal.component';
import { ToastService } from '../../shared/toast/toast.service';
import { environment } from '../../../../environments/environment';

const TOOL_PRESETS = [
  { icon: 'imagePlus' as const, label: 'Create an image', insert: 'Generate an image of ' },
  { icon: 'barChart3' as const, label: 'Analyze data / chart', insert: 'Chart this data: ' },
  { icon: 'gitBranch' as const, label: 'Explain with a diagram', insert: 'Explain with a diagram: ' },
  { icon: 'calculator' as const, label: 'Do the math', insert: 'Calculate ' },
  { icon: 'listChecks' as const, label: 'Step-by-step guide', insert: 'Give me step-by-step instructions to ' },
];

@Component({
  selector: 'app-chat-input',
  standalone: true,
  imports: [
    FormsModule,
    IconComponent,
    PopoverComponent,
    AttachmentMenuComponent,
    FilePreviewComponent,
    CameraCaptureComponent,
    VoiceRecorderComponent,
    VoiceConversationModalComponent,
  ],
  templateUrl: './chat-input.component.html',
})
export class ChatInputComponent {
  protected readonly chatStore = inject(ChatStore);
  protected readonly settingsStore = inject(SettingsStore);
  private readonly uploadService = inject(UploadService);
  private readonly toast = inject(ToastService);

  protected readonly Icons = Icons;
  protected readonly models = PLACEHOLDER_MODELS;
  protected readonly toolPresets = TOOL_PRESETS;
  protected readonly disclaimer = environment.useMockApi
    ? 'Rishubot can make mistakes. Responses are simulated until a backend is connected.'
    : 'Rishubot can make mistakes. Check important info.';

  protected readonly text = signal('');
  protected readonly pendingAttachments = signal<PendingAttachment[]>([]);
  protected readonly showCamera = signal(false);
  protected readonly showVoiceMode = signal(false);

  protected readonly selectedModel = computed(
    () => this.models.find((m) => m.id === this.chatStore.selectedModelId()) ?? this.models[0],
  );

  @ViewChild('textarea') textareaRef?: ElementRef<HTMLTextAreaElement>;

  onFilesSelected(files: File[]): void {
    for (const file of files) {
      const result = validateFile(file);
      if (!result.valid) {
        this.toast.error(result.reason!);
        continue;
      }
      const id = generateId('pending');
      const isImage = isImageFile(file);
      const previewUrl = isImage ? URL.createObjectURL(file) : undefined;

      const entry: PendingAttachment = {
        id,
        name: file.name,
        size: file.size,
        mimeType: file.type || 'application/octet-stream',
        kind: isImage ? 'image' : 'file',
        previewUrl,
        analyzed: false,
        progress: 0,
        done: false,
      };
      this.pendingAttachments.update((list) => [...list, entry]);

      this.uploadService.upload(file, {
        onProgress: (percent) => this.updatePending(id, { progress: percent }),
        onDone: (attachment) => this.updatePending(id, { ...attachment, progress: 100, done: true }),
        onError: (message) => this.updatePending(id, { error: message, done: true }),
      });
    }
  }

  onCameraCaptured(file: File): void {
    this.showCamera.set(false);
    this.onFilesSelected([file]);
  }

  removeAttachment(id: string): void {
    this.pendingAttachments.update((list) => list.filter((a) => a.id !== id));
  }

  private updatePending(id: string, patch: Partial<PendingAttachment>): void {
    this.pendingAttachments.update((list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }

  insertPreset(insert: string): void {
    this.text.set(this.text() + insert);
    this.focusTextarea();
  }

  onInterimVoice(text: string): void {
    this.text.set(text);
  }

  onFinalVoice(text: string): void {
    if (text.trim()) this.text.set(text.trim());
    this.focusTextarea();
  }

  autoGrow(el: HTMLTextAreaElement): void {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 240) + 'px';
  }

  focusTextarea(): void {
    this.textareaRef?.nativeElement.focus();
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey && this.settingsStore.sendOnEnter()) {
      event.preventDefault();
      this.send();
    }
  }

  canSend = computed(() => this.text().trim().length > 0 || this.pendingAttachments().some((a) => a.done && !a.error));

  send(): void {
    if (this.chatStore.isStreaming()) return;
    const value = this.text().trim();
    const attachments = this.pendingAttachments().filter((a) => a.done && !a.error);
    if (!value && attachments.length === 0) return;

    this.chatStore.sendMessage(value, attachments);
    this.text.set('');
    this.pendingAttachments.set([]);
    if (this.textareaRef) this.textareaRef.nativeElement.style.height = 'auto';
  }

  stop(): void {
    this.chatStore.stopGeneration();
  }
}
