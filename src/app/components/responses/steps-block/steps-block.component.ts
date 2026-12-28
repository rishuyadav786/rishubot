import { Component, input, signal } from '@angular/core';
import { StepItem } from '../../../core/models/message.model';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';

@Component({
  selector: 'app-steps-block',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4 my-2">
      @if (title()) {
        <div class="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-3">
          <app-icon [icon]="Icons.listChecks" [size]="13" />
          {{ title() }}
        </div>
      }

      @switch (layout()) {
        @case ('timeline') {
          <div class="flex flex-col">
            @for (item of items(); track $index) {
              <div class="flex gap-3">
                <div class="flex flex-col items-center">
                  <div class="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold text-white shrink-0" style="background: var(--accent-gradient)">
                    {{ $index + 1 }}
                  </div>
                  @if ($index < items().length - 1) {
                    <div class="w-px flex-1 bg-[var(--border)] my-0.5"></div>
                  }
                </div>
                <div class="pb-4">
                  <p class="font-medium text-sm">{{ item.title }}</p>
                  <p class="text-sm text-[var(--text-muted)] mt-0.5">{{ item.content }}</p>
                </div>
              </div>
            }
          </div>
        }
        @case ('expandable') {
          <div class="flex flex-col gap-1.5">
            @for (item of items(); track $index) {
              <div class="rounded-[var(--radius-sm)] border border-[var(--border)] overflow-hidden">
                <button
                  type="button"
                  class="w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium hover:bg-[var(--surface-hover)] text-left"
                  (click)="toggle($index)"
                >
                  <span>{{ $index + 1 }}. {{ item.title }}</span>
                  <app-icon [icon]="expanded().has($index) ? Icons.chevronUp : Icons.chevronDown" [size]="14" />
                </button>
                @if (expanded().has($index)) {
                  <p class="px-3 pb-2.5 text-sm text-[var(--text-muted)]">{{ item.content }}</p>
                }
              </div>
            }
          </div>
        }
        @default {
          <ol class="flex flex-col gap-2.5">
            @for (item of items(); track $index) {
              <li class="flex gap-2.5">
                <span class="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 mt-0.5" style="background: var(--accent-soft); color: var(--accent)">
                  {{ $index + 1 }}
                </span>
                <div>
                  <p class="font-medium text-sm">{{ item.title }}</p>
                  <p class="text-sm text-[var(--text-muted)] mt-0.5">{{ item.content }}</p>
                </div>
              </li>
            }
          </ol>
        }
      }
    </div>
  `,
})
export class StepsBlockComponent {
  readonly title = input<string | undefined>(undefined);
  readonly layout = input<'numbered' | 'timeline' | 'expandable'>('numbered');
  readonly items = input.required<StepItem[]>();

  protected readonly Icons = Icons;
  protected readonly expanded = signal<Set<number>>(new Set([0]));

  toggle(index: number): void {
    this.expanded.update((set) => {
      const next = new Set(set);
      next.has(index) ? next.delete(index) : next.add(index);
      return next;
    });
  }
}
