import { Injectable, computed, inject, signal } from '@angular/core';
import { Conversation, Folder } from '../models/chat.model';
import { Attachment, ChatMessage, ResponseBlock } from '../models/message.model';
import { ChatService } from '../api/chat.service';
import { AgentService } from '../api/agent.service';
import { StreamHandle } from '../mock/mock-agent.service';
import { generateId } from '../utils/id.util';
import { PLACEHOLDER_MODELS } from '../models/agent.model';

@Injectable({ providedIn: 'root' })
export class ChatStore {
  private readonly chatService = inject(ChatService);
  private readonly agentService = inject(AgentService);

  readonly conversations = signal<Conversation[]>([]);
  readonly folders = signal<Folder[]>([]);
  readonly activeConversationId = signal<string | null>(null);
  readonly messagesByConversation = signal<Record<string, ChatMessage[]>>({});
  readonly streamingConversationId = signal<string | null>(null);
  readonly searchQuery = signal<string>('');
  readonly selectedModelId = signal<string>(PLACEHOLDER_MODELS[0].id);
  readonly activeFolderId = signal<string | null>(null);

  private readonly promptByMessageId = new Map<string, string>();
  private activeStreamHandle: StreamHandle | null = null;

  readonly activeMessages = computed(() => this.messagesByConversation()[this.activeConversationId() ?? ''] ?? []);

  readonly filteredConversations = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const folderId = this.activeFolderId();
    let list = this.conversations();
    if (folderId) list = list.filter((c) => c.folderId === folderId);
    return q ? list.filter((c) => c.title.toLowerCase().includes(q)) : list;
  });

  readonly pinnedConversations = computed(() => this.filteredConversations().filter((c) => c.pinned));
  readonly unpinnedConversations = computed(() => this.filteredConversations().filter((c) => !c.pinned));

  readonly isStreaming = computed(
    () => this.streamingConversationId() !== null && this.streamingConversationId() === this.activeConversationId(),
  );

  init(): void {
    this.chatService.getConversations().subscribe((list) => this.conversations.set(list));
  }

  selectConversation(id: string): void {
    this.activeConversationId.set(id);
    if (this.messagesByConversation()[id]) return;
    this.chatService.getConversation(id).subscribe((result) => {
      if (!result) return;
      this.messagesByConversation.update((map) => ({ ...map, [id]: result.messages }));
    });
  }

  newConversation(): void {
    this.chatService.createConversation().subscribe((conversation) => {
      this.conversations.update((list) => [conversation, ...list]);
      this.messagesByConversation.update((map) => ({ ...map, [conversation.id]: [] }));
      this.activeConversationId.set(conversation.id);
    });
  }

  private ensureActiveConversation(): string {
    const current = this.activeConversationId();
    if (current) return current;
    const conversation: Conversation = {
      id: generateId('conv'),
      title: 'New chat',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      pinned: false,
      folderId: null,
    };
    this.conversations.update((list) => [conversation, ...list]);
    this.messagesByConversation.update((map) => ({ ...map, [conversation.id]: [] }));
    this.activeConversationId.set(conversation.id);
    this.chatService.createConversation(conversation.title, conversation.id).subscribe();
    return conversation.id;
  }

  sendMessage(prompt: string, attachments: Attachment[] = []): void {
    const conversationId = this.ensureActiveConversation();
    const userMessage: ChatMessage = {
      id: generateId('msg'),
      conversationId,
      role: 'user',
      content: prompt,
      attachments,
      createdAt: Date.now(),
      status: 'complete',
    };
    this.appendMessage(conversationId, userMessage);
    this.maybeAutoTitle(conversationId, prompt);
    this.beginAssistantReply(conversationId, prompt);
  }

  private beginAssistantReply(conversationId: string, prompt: string): void {
    const assistantMessage: ChatMessage = {
      id: generateId('msg'),
      conversationId,
      role: 'assistant',
      content: '',
      attachments: [],
      blocks: [],
      createdAt: Date.now(),
      status: 'streaming',
      modelId: this.selectedModelId(),
    };
    this.appendMessage(conversationId, assistantMessage);
    this.promptByMessageId.set(assistantMessage.id, prompt);
    this.streamingConversationId.set(conversationId);

    this.activeStreamHandle = this.agentService.streamMessage(
      { conversationId, prompt, modelId: this.selectedModelId() },
      {
        onBlocks: (blocks) => this.updateMessage(conversationId, assistantMessage.id, (m) => ({
          ...m,
          blocks,
          content: plainTextFromBlocks(blocks),
        })),
        onError: (message) => {
          const errorBlock: ResponseBlock = {
            type: 'text',
            markdown: `**Unable to get a response.** ${message}`,
          };
          this.updateMessage(conversationId, assistantMessage.id, (m) => ({
            ...m,
            blocks: [errorBlock],
            content: errorBlock.markdown,
            status: 'error',
          }));
          this.streamingConversationId.set(null);
          this.activeStreamHandle = null;
          this.persist(conversationId);
        },
        onDone: () => {
          this.updateMessage(conversationId, assistantMessage.id, (m) => ({
            ...m,
            status: m.status === 'streaming' ? 'complete' : m.status,
          }));
          this.streamingConversationId.set(null);
          this.activeStreamHandle = null;
          this.persist(conversationId);
        },
      },
    );
  }

  stopGeneration(): void {
    if (!this.activeStreamHandle) return;
    const conversationId = this.activeConversationId();
    this.activeStreamHandle.stop();
    this.activeStreamHandle = null;
    if (conversationId) {
      const messages = this.activeMessages();
      const last = messages[messages.length - 1];
      if (last?.role === 'assistant' && last.status === 'streaming') {
        this.updateMessage(conversationId, last.id, (m) => ({ ...m, status: 'stopped' }));
      }
    }
    this.streamingConversationId.set(null);
  }

  regenerate(messageId: string): void {
    const conversationId = this.activeConversationId();
    if (!conversationId) return;
    const prompt = this.promptByMessageId.get(messageId);
    const messages = this.messagesByConversation()[conversationId] ?? [];
    const idx = messages.findIndex((m) => m.id === messageId);
    if (idx === -1 || !prompt) return;

    this.messagesByConversation.update((map) => ({
      ...map,
      [conversationId]: messages.slice(0, idx),
    }));
    this.beginAssistantReply(conversationId, prompt);
  }

  editMessage(messageId: string, newContent: string): void {
    const conversationId = this.activeConversationId();
    if (!conversationId) return;
    const messages = this.messagesByConversation()[conversationId] ?? [];
    const idx = messages.findIndex((m) => m.id === messageId);
    if (idx === -1) return;

    const edited: ChatMessage = { ...messages[idx], content: newContent };
    this.messagesByConversation.update((map) => ({
      ...map,
      [conversationId]: [...messages.slice(0, idx), edited],
    }));
    this.beginAssistantReply(conversationId, newContent);
  }

  continueMessage(messageId: string): void {
    const conversationId = this.activeConversationId();
    if (!conversationId) return;
    const messages = this.messagesByConversation()[conversationId] ?? [];
    const message = messages.find((m) => m.id === messageId);
    if (!message) return;

    const baseBlocks = message.blocks ?? [];
    this.updateMessage(conversationId, messageId, (m) => ({ ...m, status: 'streaming' }));
    this.streamingConversationId.set(conversationId);

    this.activeStreamHandle = this.agentService.streamMessage(
      {
        conversationId,
        prompt: 'Continue your previous response from exactly where it left off. Do not repeat anything you already said.',
        modelId: this.selectedModelId(),
      },
      {
        onBlocks: (blocks) => this.updateMessage(conversationId, messageId, (m) => ({
          ...m,
          blocks: [...baseBlocks, ...blocks],
          content: plainTextFromBlocks([...baseBlocks, ...blocks]),
        })),
        onError: (message) => {
          const errorBlock: ResponseBlock = {
            type: 'text',
            markdown: `**Unable to continue the response.** ${message}`,
          };
          const blocks = [...baseBlocks, errorBlock];
          this.updateMessage(conversationId, messageId, (m) => ({
            ...m,
            blocks,
            content: plainTextFromBlocks(blocks),
            status: 'error',
          }));
          this.streamingConversationId.set(null);
          this.activeStreamHandle = null;
          this.persist(conversationId);
        },
        onDone: () => {
          this.updateMessage(conversationId, messageId, (m) => ({
            ...m,
            status: m.status === 'streaming' ? 'complete' : m.status,
          }));
          this.streamingConversationId.set(null);
          this.activeStreamHandle = null;
          this.persist(conversationId);
        },
      },
    );
  }

  toggleLike(messageId: string, value: 'up' | 'down'): void {
    const conversationId = this.activeConversationId();
    if (!conversationId) return;
    this.updateMessage(conversationId, messageId, (m) => ({
      ...m,
      liked: m.liked === value ? null : value,
    }));
    this.persist(conversationId);
  }

  createFolder(name: string): void {
    this.folders.update((list) => [...list, { id: generateId('folder'), name }]);
  }

  deleteFolder(id: string): void {
    this.folders.update((list) => list.filter((f) => f.id !== id));
    this.conversations.update((list) => list.map((c) => (c.folderId === id ? { ...c, folderId: null } : c)));
    if (this.activeFolderId() === id) this.activeFolderId.set(null);
  }

  assignConversationToFolder(conversationId: string, folderId: string | null): void {
    this.conversations.update((list) => list.map((c) => (c.id === conversationId ? { ...c, folderId } : c)));
    this.chatService.updateConversation(conversationId, { folderId }).subscribe();
  }

  renameConversation(id: string, title: string): void {
    this.conversations.update((list) => list.map((c) => (c.id === id ? { ...c, title } : c)));
    this.chatService.updateConversation(id, { title }).subscribe();
  }

  togglePin(id: string): void {
    const conversation = this.conversations().find((c) => c.id === id);
    if (!conversation) return;
    const pinned = !conversation.pinned;
    this.conversations.update((list) => list.map((c) => (c.id === id ? { ...c, pinned } : c)));
    this.chatService.updateConversation(id, { pinned }).subscribe();
  }

  deleteConversation(id: string): void {
    this.chatService.deleteConversation(id).subscribe();
    this.conversations.update((list) => list.filter((c) => c.id !== id));
    this.messagesByConversation.update((map) => {
      const { [id]: _removed, ...rest } = map;
      return rest;
    });
    if (this.activeConversationId() === id) this.activeConversationId.set(null);
  }

  exportConversationMarkdown(id: string): string {
    const conversation = this.conversations().find((c) => c.id === id);
    const messages = this.messagesByConversation()[id] ?? [];
    const lines = [`# ${conversation?.title ?? 'Conversation'}`, ''];
    for (const m of messages) {
      lines.push(`**${m.role === 'user' ? 'You' : 'Assistant'}:**`, '', m.content, '');
    }
    return lines.join('\n');
  }

  clearAllData(): void {
    this.conversations.set([]);
    this.messagesByConversation.set({});
    this.activeConversationId.set(null);
    localStorage.removeItem('rishubot:conversations');
    localStorage.removeItem('rishubot:messages');
  }

  private appendMessage(conversationId: string, message: ChatMessage): void {
    this.messagesByConversation.update((map) => ({
      ...map,
      [conversationId]: [...(map[conversationId] ?? []), message],
    }));
  }

  private updateMessage(conversationId: string, messageId: string, updater: (m: ChatMessage) => ChatMessage): void {
    this.messagesByConversation.update((map) => ({
      ...map,
      [conversationId]: (map[conversationId] ?? []).map((m) => (m.id === messageId ? updater(m) : m)),
    }));
  }

  private maybeAutoTitle(conversationId: string, prompt: string): void {
    const conversation = this.conversations().find((c) => c.id === conversationId);
    if (!conversation || conversation.title !== 'New chat') return;
    const title = prompt.trim().slice(0, 48) || 'New chat';
    this.conversations.update((list) => list.map((c) => (c.id === conversationId ? { ...c, title } : c)));
    this.chatService.updateConversation(conversationId, { title }).subscribe();
  }

  private persist(conversationId: string): void {
    this.chatService.saveMessages(conversationId, this.messagesByConversation()[conversationId] ?? []);
  }
}

function plainTextFromBlocks(blocks: ResponseBlock[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'text':
          return b.markdown;
        case 'code':
          return `\`\`\`${b.language}\n${b.code}\n\`\`\``;
        case 'math':
          return b.expression;
        default:
          return '';
      }
    })
    .filter(Boolean)
    .join('\n\n');
}
