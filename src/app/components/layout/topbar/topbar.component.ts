import { Component, EventEmitter, Output, inject } from '@angular/core';
import { SettingsStore, ThemeMode } from '../../../core/stores/settings.store';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';
import { PopoverComponent } from '../../shared/popover/popover.component';

const THEME_CYCLE: ThemeMode[] = ['dark', 'light', 'system'];
const THEME_ICON: Record<ThemeMode, keyof typeof Icons> = { dark: 'moon', light: 'sun', system: 'monitor' };

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [IconComponent, PopoverComponent],
  template: `
    <header class="h-16 flex items-center gap-3 px-4 border-b border-[var(--border-subtle)] shrink-0">
      <button type="button" class="icon-btn focus-ring p-2 md:hidden" (click)="openMobileSidebar.emit()" aria-label="Open sidebar">
        <app-icon [icon]="Icons.menu" [size]="19" />
      </button>

      <span class="font-medium text-sm text-[var(--text-muted)] truncate">{{ title }}</span>

      <div class="ml-auto flex items-center gap-1.5">
        <app-popover>
          <button trigger type="button" class="icon-btn focus-ring p-2" aria-label="Theme">
            <app-icon [icon]="Icons[themeIcon()]" [size]="17" />
          </button>
          <div panel class="min-w-[150px] text-sm">
            @for (mode of themeModes; track mode) {
              <button
                type="button"
                class="w-full flex items-center gap-2 px-3 py-2 hover:bg-[var(--surface-hover)] text-left capitalize"
                [class.text-[var(--accent)]]="settingsStore.themeMode() === mode"
                (click)="settingsStore.setThemeMode(mode)"
              >
                <app-icon [icon]="Icons[themeIconFor(mode)]" [size]="14" />
                {{ mode }}
              </button>
            }
          </div>
        </app-popover>
      </div>
    </header>
  `,
})
export class TopbarComponent {
  protected readonly settingsStore = inject(SettingsStore);
  protected readonly Icons = Icons;
  protected readonly themeModes = THEME_CYCLE;
  readonly title = 'Rishubot';

  @Output() openMobileSidebar = new EventEmitter<void>();

  themeIcon() {
    return THEME_ICON[this.settingsStore.themeMode()];
  }

  themeIconFor(mode: ThemeMode) {
    return THEME_ICON[mode];
  }
}
