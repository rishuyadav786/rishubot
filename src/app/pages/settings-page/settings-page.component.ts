import { Component, inject, signal } from '@angular/core';
import { ACCENT_PRESETS, AccentId, BubbleStyle, Density, FontSize, SettingsStore, ThemeMode } from '../../core/stores/settings.store';
import { ChatStore } from '../../core/stores/chat.store';
import { PLACEHOLDER_MODELS } from '../../core/models/agent.model';
import { IconComponent } from '../../components/shared/icon/icon.component';
import { Icons } from '../../components/shared/icon/icons';
import { ToggleComponent } from '../../components/shared/toggle/toggle.component';
import { ConfirmDialogComponent } from '../../components/shared/confirm-dialog/confirm-dialog.component';
import { ToastService } from '../../components/shared/toast/toast.service';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [IconComponent, ToggleComponent, ConfirmDialogComponent],
  templateUrl: './settings-page.component.html',
})
export class SettingsPageComponent {
  protected readonly settings = inject(SettingsStore);
  protected readonly chatStore = inject(ChatStore);
  private readonly toast = inject(ToastService);

  protected readonly Icons = Icons;
  protected readonly accentPresets = ACCENT_PRESETS;
  protected readonly models = PLACEHOLDER_MODELS;
  protected readonly themeModes: ThemeMode[] = ['dark', 'light', 'system'];
  protected readonly fontSizes: FontSize[] = ['sm', 'md', 'lg'];
  protected readonly bubbleStyles: BubbleStyle[] = ['filled', 'minimal'];
  protected readonly densities: Density[] = ['comfortable', 'compact'];

  protected readonly confirmingClear = signal(false);

  protected readonly shortcuts = [
    { keys: 'Ctrl/⌘ + K', action: 'Search conversations' },
    { keys: 'Ctrl/⌘ + Shift + O', action: 'New chat' },
    { keys: 'Enter', action: 'Send message' },
    { keys: 'Shift + Enter', action: 'New line' },
    { keys: 'Esc', action: 'Close dialog / stop recording' },
  ];

  setAccentPreset(id: AccentId): void {
    this.settings.setAccent(id);
  }

  onCustomColor(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.settings.setCustomAccent(value);
  }

  exportAllData(): void {
    const payload = {
      settings: localStorage.getItem('rishubot:settings'),
      conversations: localStorage.getItem('rishubot:conversations'),
      messages: localStorage.getItem('rishubot:messages'),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rishubot-data-export.json';
    a.click();
    URL.revokeObjectURL(url);
    this.toast.success('Exported your data');
  }

  confirmClearData(): void {
    this.chatStore.clearAllData();
    this.confirmingClear.set(false);
    this.toast.success('All conversations cleared');
  }
}
