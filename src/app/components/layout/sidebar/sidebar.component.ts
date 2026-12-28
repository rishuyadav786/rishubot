import { Component, EventEmitter, Output, computed, inject, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ChatStore } from '../../../core/stores/chat.store';
import { SettingsStore } from '../../../core/stores/settings.store';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';
import { PopoverComponent } from '../../shared/popover/popover.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { Conversation } from '../../../core/models/chat.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    FormsModule,
    NgTemplateOutlet,
    IconComponent,
    PopoverComponent,
    ConfirmDialogComponent,
  ],
  templateUrl: './sidebar.component.html',
  host: { style: 'display: contents' },
})
export class SidebarComponent {
  protected readonly chatStore = inject(ChatStore);
  protected readonly settingsStore = inject(SettingsStore);
  private readonly router = inject(Router);

  readonly mobileOpen = input(false);
  @Output() closeMobile = new EventEmitter<void>();

  protected readonly Icons = Icons;

  protected readonly renamingId = signal<string | null>(null);
  protected readonly renameValue = signal('');
  protected readonly pendingDeleteId = signal<string | null>(null);
  protected readonly creatingFolder = signal(false);
  protected readonly newFolderName = signal('');

  protected readonly user = { name: 'Rishu Yadav', email: 'rishu@rishubot.ai', avatarInitial: 'R' };

  protected readonly collapsed = computed(() => this.settingsStore.sidebarCollapsed());

  newChat(): void {
    this.chatStore.newConversation();
    this.router.navigate(['/chat', this.chatStore.activeConversationId()]);
    this.closeMobile.emit();
  }

  openConversation(conversation: Conversation): void {
    this.chatStore.selectConversation(conversation.id);
    this.router.navigate(['/chat', conversation.id]);
    this.closeMobile.emit();
  }

  startRename(conversation: Conversation): void {
    this.renamingId.set(conversation.id);
    this.renameValue.set(conversation.title);
  }

  commitRename(): void {
    const id = this.renamingId();
    if (id && this.renameValue().trim()) {
      this.chatStore.renameConversation(id, this.renameValue().trim());
    }
    this.renamingId.set(null);
  }

  confirmDelete(): void {
    const id = this.pendingDeleteId();
    if (id) {
      this.chatStore.deleteConversation(id);
      if (this.router.url.includes(id)) this.router.navigate(['/chat']);
    }
    this.pendingDeleteId.set(null);
  }

  submitNewFolder(): void {
    const name = this.newFolderName().trim();
    if (name) this.chatStore.createFolder(name);
    this.newFolderName.set('');
    this.creatingFolder.set(false);
  }

  toggleFolderFilter(folderId: string): void {
    this.chatStore.activeFolderId.update((current) => (current === folderId ? null : folderId));
  }
}
