import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';
import { ChatStore } from '../../../core/stores/chat.store';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent],
  template: `
    <div class="flex h-dvh w-screen overflow-hidden bg-[var(--bg)] text-[var(--text)]">
      @if (mobileSidebarOpen()) {
        <div class="fixed inset-0 z-40 bg-black/50 md:hidden" (click)="mobileSidebarOpen.set(false)"></div>
      }
      <app-sidebar [mobileOpen]="mobileSidebarOpen()" (closeMobile)="mobileSidebarOpen.set(false)" />
      <div class="flex-1 flex flex-col min-w-0">
        <app-topbar (openMobileSidebar)="mobileSidebarOpen.set(true)" />
        <main class="flex-1 min-h-0">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class AppShellComponent {
  protected readonly mobileSidebarOpen = signal(false);
  private readonly chatStore = inject(ChatStore);

  constructor() {
    this.chatStore.init();
  }
}
