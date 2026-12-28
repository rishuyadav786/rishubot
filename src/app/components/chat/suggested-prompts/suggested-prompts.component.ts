import { Component, EventEmitter, Output } from '@angular/core';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';

const PROMPTS = [
  { icon: 'code2' as const, label: 'Write a function', prompt: 'Write a debounce function in TypeScript' },
  { icon: 'gitBranch' as const, label: 'Explain visually', prompt: 'Explain how a request flows through this app, with a diagram' },
  { icon: 'barChart3' as const, label: 'Visualize data', prompt: 'Show me a chart of monthly active users' },
  { icon: 'listChecks' as const, label: 'Get a guide', prompt: 'Give me step-by-step instructions to plan a project' },
];

@Component({
  selector: 'app-suggested-prompts',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-lg">
      @for (item of prompts; track item.label) {
        <button
          type="button"
          class="focus-ring surface rounded-[var(--radius-md)] px-4 py-3.5 text-left flex items-start gap-3 hover:bg-[var(--surface-hover)] transition-colors"
          (click)="selected.emit(item.prompt)"
        >
          <app-icon [icon]="Icons[item.icon]" [size]="16" class="mt-0.5 shrink-0 text-[var(--accent)]" />
          <span>
            <span class="block text-sm font-medium">{{ item.label }}</span>
            <span class="block text-xs text-[var(--text-faint)] mt-0.5 line-clamp-1">{{ item.prompt }}</span>
          </span>
        </button>
      }
    </div>
  `,
})
export class SuggestedPromptsComponent {
  protected readonly prompts = PROMPTS;
  protected readonly Icons = Icons;
  @Output() selected = new EventEmitter<string>();
}
