import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiClientService } from './client.service';
import { Conversation } from '../models/chat.model';
import { ChatMessage } from '../models/message.model';
import { generateId } from '../utils/id.util';

const CONVERSATIONS_KEY = 'rishubot:conversations';
const MESSAGES_KEY = 'rishubot:messages';

/**
 * Conversation + message persistence. Mock mode reads/writes `localStorage`
 * synchronously but still returns `Observable`s so swapping to real
 * `HttpClient` calls against a backend (same method signatures) is a
 * drop-in change — nothing above this layer needs to change.
 *
 * Message *sending/streaming* lives in `AgentService`; this service only
 * persists the resulting conversation/message history.
 */
@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly client = inject(ApiClientService);

  getConversations(): Observable<Conversation[]> {
    if (environment.useMockApi) return of(this.readConversations());
    return this.client.get<Conversation[]>('/conversations');
  }

  getConversation(id: string): Observable<{ conversation: Conversation; messages: ChatMessage[] } | null> {
    if (environment.useMockApi) {
      const conversation = this.readConversations().find((c) => c.id === id) ?? null;
      if (!conversation) return of(null);
      return of({ conversation, messages: this.readMessages()[id] ?? [] });
    }
    return this.client.get(`/conversations/${id}`);
  }

  createConversation(title = 'New chat', id?: string): Observable<Conversation> {
    const conversation: Conversation = {
      id: id ?? generateId('conv'),
      title,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      pinned: false,
      folderId: null,
    };
    if (environment.useMockApi) {
      const all = this.readConversations();
      all.unshift(conversation);
      this.writeConversations(all);
      return of(conversation);
    }
    // Pass the id through so a locally-generated conversation (see
    // ChatStore.ensureActiveConversation) is persisted under the same id
    // instead of the backend minting a different one.
    return this.client.post<Conversation>('/conversations', { title, id: conversation.id });
  }

  updateConversation(id: string, patch: Partial<Conversation>): Observable<Conversation | null> {
    if (environment.useMockApi) {
      const all = this.readConversations();
      const idx = all.findIndex((c) => c.id === id);
      if (idx === -1) return of(null);
      all[idx] = { ...all[idx], ...patch, updatedAt: Date.now() };
      this.writeConversations(all);
      return of(all[idx]);
    }
    return this.client.post<Conversation>(`/conversations/${id}`, patch);
  }

  deleteConversation(id: string): Observable<void> {
    if (environment.useMockApi) {
      this.writeConversations(this.readConversations().filter((c) => c.id !== id));
      const messages = this.readMessages();
      delete messages[id];
      this.writeMessages(messages);
      return of(void 0);
    }
    return this.client.delete<void>(`/conversations/${id}`);
  }

  saveMessages(conversationId: string, messages: ChatMessage[]): void {
    if (!environment.useMockApi) return; // real backend persists as messages are sent
    const all = this.readMessages();
    all[conversationId] = messages;
    this.writeMessages(all);
  }

  private readConversations(): Conversation[] {
    try {
      return JSON.parse(localStorage.getItem(CONVERSATIONS_KEY) ?? '[]') as Conversation[];
    } catch {
      return [];
    }
  }

  private writeConversations(conversations: Conversation[]): void {
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
  }

  private readMessages(): Record<string, ChatMessage[]> {
    try {
      return JSON.parse(localStorage.getItem(MESSAGES_KEY) ?? '{}') as Record<string, ChatMessage[]>;
    } catch {
      return {};
    }
  }

  private writeMessages(messages: Record<string, ChatMessage[]>): void {
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
  }
}
