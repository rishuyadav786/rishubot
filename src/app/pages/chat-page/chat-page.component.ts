import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChatStore } from '../../core/stores/chat.store';
import { MessageListComponent } from '../../components/chat/message-list/message-list.component';
import { ChatInputComponent } from '../../components/chat/chat-input/chat-input.component';
import { SuggestedPromptsComponent } from '../../components/chat/suggested-prompts/suggested-prompts.component';
import { IconComponent } from '../../components/shared/icon/icon.component';
import { Icons } from '../../components/shared/icon/icons';
import { PopoverComponent } from '../../components/shared/popover/popover.component';
import { ToastService } from '../../components/shared/toast/toast.service';

@Component({
  selector: 'app-chat-page',
  standalone: true,
  imports: [MessageListComponent, ChatInputComponent, SuggestedPromptsComponent, IconComponent, PopoverComponent],
  templateUrl: './chat-page.component.html',
})
export class ChatPageComponent {
  protected readonly chatStore = inject(ChatStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly Icons = Icons;
  protected readonly pendingPrompt = signal('');

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) this.chatStore.selectConversation(id);
    });
  }

  useSuggestion(prompt: string): void {
    this.chatStore.sendMessage(prompt);
    const id = this.chatStore.activeConversationId();
    if (id) this.router.navigate(['/chat', id]);
  }

  exportConversation(): void {
    const id = this.chatStore.activeConversationId();
    if (!id) return;
    const markdown = this.chatStore.exportConversationMarkdown(id);
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.activeTitle() || 'conversation'}.md`;
    a.click();
    URL.revokeObjectURL(url);
    this.toast.success('Exported conversation');
  }

  clearChat(): void {
    const id = this.chatStore.activeConversationId();
    if (id) this.chatStore.deleteConversation(id);
    this.router.navigate(['/chat']);
  }

  activeTitle(): string {
    const id = this.chatStore.activeConversationId();
    return this.chatStore.conversations().find((c) => c.id === id)?.title ?? 'New chat';
  }
}
