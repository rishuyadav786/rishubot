import { Component, ElementRef, effect, input, viewChild, viewChildren } from '@angular/core';
import katex from 'katex';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';

@Component({
  selector: 'app-math-block',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4 my-2">
      @if (title()) {
        <div class="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-2.5">
          <app-icon [icon]="Icons.calculator" [size]="13" />
          {{ title() }}
        </div>
      }
      <div #expressionEl class="overflow-x-auto py-1"></div>

      @if (steps() && steps()!.length) {
        <div class="mt-3 pt-3 border-t border-[var(--border-subtle)] flex flex-col gap-2">
          @for (step of steps(); track $index) {
            <div class="flex gap-2 text-sm text-[var(--text-muted)]">
              <span class="text-[var(--text-faint)] shrink-0">{{ $index + 1 }}.</span>
              <span #stepEl class="overflow-x-auto"></span>
            </div>
          }
        </div>
      }

      @if (resultLabel()) {
        <div class="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-sm)] text-sm font-semibold" style="background: var(--accent-soft); color: var(--accent)">
          <app-icon [icon]="Icons.circleCheck" [size]="14" />
          Result: {{ resultLabel() }}
        </div>
      }
    </div>
  `,
})
export class MathBlockComponent {
  readonly title = input<string | undefined>(undefined);
  readonly expression = input.required<string>();
  readonly steps = input<string[] | undefined>(undefined);
  readonly resultLabel = input<string | undefined>(undefined);

  protected readonly Icons = Icons;

  private readonly expressionEl = viewChild<ElementRef<HTMLElement>>('expressionEl');
  private readonly stepEls = viewChildren<ElementRef<HTMLElement>>('stepEl');

  constructor() {
    effect(() => {
      const expr = this.expression();
      const stepList = this.steps() ?? [];
      const expressionRef = this.expressionEl();
      if (expressionRef) {
        renderKatexInto(expressionRef.nativeElement, expr, true);
      }
      this.stepEls().forEach((ref, i) => {
        if (stepList[i] !== undefined) renderMixedText(ref.nativeElement, stepList[i]);
      });
    });
  }
}

function renderKatexInto(el: HTMLElement, expression: string, displayMode: boolean): void {
  try {
    katex.render(expression, el, { throwOnError: false, displayMode });
  } catch {
    el.textContent = expression;
  }
}

/** Steps mix plain text with inline \( ... \) math segments. */
function renderMixedText(el: HTMLElement, text: string): void {
  el.innerHTML = '';
  const parts = text.split(/\\\(([^]*?)\\\)/g);
  parts.forEach((part, i) => {
    if (i % 2 === 1) {
      const span = document.createElement('span');
      try {
        katex.render(part, span, { throwOnError: false, displayMode: false });
      } catch {
        span.textContent = part;
      }
      el.appendChild(span);
    } else if (part) {
      el.appendChild(document.createTextNode(part));
    }
  });
}
