import { Component, ElementRef, effect, input, signal, viewChild } from '@angular/core';
import Prism from 'prismjs';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';

@Component({
  selector: 'app-code-block',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="rounded-[var(--radius-md)] border border-[var(--border)] overflow-hidden my-2 bg-[var(--surface)]">
      <div class="flex items-center justify-between px-3.5 py-2 border-b border-[var(--border)] bg-[var(--surface-hover)]">
        <span class="text-xs font-medium text-[var(--text-muted)] flex items-center gap-2">
          <app-icon [icon]="Icons.code2" [size]="13" />
          {{ filename() || language() }}
        </span>
        <button type="button" class="icon-btn focus-ring flex items-center gap-1 px-2 py-1 text-xs" (click)="copy()">
          <app-icon [icon]="copied() ? Icons.check : Icons.copy" [size]="13" />
          {{ copied() ? 'Copied' : 'Copy' }}
        </button>
      </div>
      <pre class="!m-0 !bg-transparent overflow-x-auto px-4 py-3 text-[13px]"><code #codeEl [class]="'language-' + language()">{{ code() }}</code></pre>
    </div>
  `,
})
export class CodeBlockComponent {
  readonly code = input.required<string>();
  readonly language = input<string>('text');
  readonly filename = input<string | undefined>(undefined);

  readonly copied = signal(false);
  protected readonly Icons = Icons;

  // Signal-based query so effect() tracks it and re-runs once the view is ready.
  private readonly codeEl = viewChild<ElementRef<HTMLElement>>('codeEl');

  constructor() {
    effect(() => {
      this.code();
      this.language();
      const el = this.codeEl();
      if (el) Prism.highlightElement(el.nativeElement);
    });
  }

  async copy(): Promise<void> {
    await navigator.clipboard.writeText(this.code());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1600);
  }
}
