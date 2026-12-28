import { Component, ElementRef, inject, effect, input, viewChild } from '@angular/core';
import mermaid from 'mermaid';
import { SettingsStore } from '../../../core/stores/settings.store';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';
import { generateId } from '../../../core/utils/id.util';

@Component({
  selector: 'app-diagram-block',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4 my-2">
      @if (title()) {
        <div class="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-2.5">
          <app-icon [icon]="Icons.gitBranch" [size]="13" />
          {{ title() }}
        </div>
      }
      <div #container class="mermaid-surface flex justify-center overflow-x-auto"></div>
    </div>
  `,
})
export class DiagramBlockComponent {
  readonly title = input<string | undefined>(undefined);
  readonly definition = input.required<string>();

  protected readonly Icons = Icons;
  private readonly settings = inject(SettingsStore);
  private readonly diagramId = generateId('diagram');

  // Signal-based query: unlike @ViewChild, reading this inside effect()
  // tracks it reactively, so the effect re-runs once the view is ready
  // instead of racing ahead of it on the first (silently skipped) run.
  private readonly container = viewChild<ElementRef<HTMLElement>>('container');

  constructor() {
    effect(() => {
      const definition = this.definition();
      const theme = this.settings.resolvedTheme();
      const el = this.container()?.nativeElement;
      if (!el) return;
      void this.render(el, definition, theme);
    });
  }

  private async render(el: HTMLElement, definition: string, theme: 'dark' | 'light'): Promise<void> {
    mermaid.initialize({
      startOnLoad: false,
      theme: theme === 'dark' ? 'dark' : 'default',
      securityLevel: 'strict',
      fontFamily: 'Inter, sans-serif',
    });
    try {
      const { svg } = await mermaid.render(this.diagramId, definition);
      el.innerHTML = svg;
    } catch {
      el.innerHTML = '';
      el.textContent = 'Could not render diagram.';
    }
  }
}
