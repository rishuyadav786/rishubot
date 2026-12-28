import { Component, ElementRef, ViewChild, afterNextRender, effect, inject, input } from '@angular/core';
import { ChatMessage } from '../../../core/models/message.model';
import { MessageBubbleComponent } from '../message-bubble/message-bubble.component';
import { ChatStore } from '../../../core/stores/chat.store';

@Component({
  selector: 'app-message-list',
  standalone: true,
  imports: [MessageBubbleComponent],
  template: `
    <div #scrollEl class="h-full overflow-y-auto">
      <div class="max-w-3xl mx-auto px-4 md:px-6 py-6 flex flex-col gap-6">
        @for (message of messages(); track message.id; let last = $last) {
          <app-message-bubble [message]="message" [isLast]="last" />
        }
      </div>
    </div>
  `,
})
export class MessageListComponent {
  readonly messages = input.required<ChatMessage[]>();
  protected readonly chatStore = inject(ChatStore);

  @ViewChild('scrollEl') scrollEl?: ElementRef<HTMLElement>;

  private lastConversationId: string | null = null;

  constructor() {
    // The component is only created once there are messages to show (see
    // chat-page.component.html), and ViewChild queries aren't signals, so
    // the effect below can't rely on a later signal change to notice the
    // element became available — it may already have missed the only
    // signal change by the time the view is ready. afterNextRender runs
    // once the initial view is actually committed, guaranteeing scrollEl
    // exists, so the very first open of a conversation always lands at
    // the bottom instead of wherever the heuristic in the effect guesses.
    afterNextRender(() => {
      const el = this.scrollEl?.nativeElement;
      if (!el) return;
      el.scrollTop = el.scrollHeight;
      this.lastConversationId = this.chatStore.activeConversationId();
    });

    effect(() => {
      const conversationId = this.chatStore.activeConversationId();
      const count = this.messages().length;
      const lastBlocks = this.messages()[count - 1]?.blocks?.length ?? 0;
      void lastBlocks;
      const el = this.scrollEl?.nativeElement;
      if (!el) return;

      const conversationChanged = conversationId !== this.lastConversationId;
      this.lastConversationId = conversationId;

      if (conversationChanged) {
        // Jump straight to the bottom (latest messages) when opening a
        // conversation — wait a frame for the new messages to actually
        // render so scrollHeight reflects the real content height.
        requestAnimationFrame(() => requestAnimationFrame(() => el.scrollTo({ top: el.scrollHeight })));
        return;
      }

      const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 160;
      if (nearBottom || count <= 1) {
        requestAnimationFrame(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }));
      }
    });
  }
}
