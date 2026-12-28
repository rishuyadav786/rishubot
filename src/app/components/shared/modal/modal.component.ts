import { Component, EventEmitter, Output, input } from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { animate, style, transition, trigger } from '@angular/animations';
import { IconComponent } from '../icon/icon.component';
import { Icons } from '../icon/icons';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [A11yModule, IconComponent],
  animations: [
    trigger('backdropIn', [
      transition(':enter', [style({ opacity: 0 }), animate('160ms ease-out', style({ opacity: 1 }))]),
      transition(':leave', [animate('140ms ease-in', style({ opacity: 0 }))]),
    ]),
    trigger('panelIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(8px) scale(0.97)' }),
        animate('180ms cubic-bezier(0.16,1,0.3,1)', style({ opacity: 1, transform: 'translateY(0) scale(1)' })),
      ]),
    ]),
  ],
  template: `
    <div
      [@backdropIn]
      class="fixed inset-0 z-[150] flex items-center justify-center p-4"
      style="background: var(--overlay)"
      (click)="close.emit()"
      (keydown.escape)="close.emit()"
    >
      <div
        cdkTrapFocus
        cdkTrapFocusAutoCapture
        [@panelIn]
        class="surface rounded-[var(--radius-lg)] shadow-2xl w-full flex flex-col max-h-[85vh]"
        [class]="maxWidthClass()"
        (click)="$event.stopPropagation()"
        role="dialog"
        aria-modal="true"
      >
        @if (title()) {
          <div class="flex items-center justify-between px-5 py-4 border-b border-[var(--border)] shrink-0">
            <h2 class="text-base font-semibold">{{ title() }}</h2>
            <button type="button" class="icon-btn focus-ring p-1.5" (click)="close.emit()" aria-label="Close">
              <app-icon [icon]="Icons.x" [size]="18" />
            </button>
          </div>
        }
        <div class="overflow-y-auto">
          <ng-content />
        </div>
      </div>
    </div>
  `,
})
export class ModalComponent {
  readonly title = input<string>('');
  readonly maxWidthClass = input<string>('max-w-lg');
  @Output() close = new EventEmitter<void>();
  protected readonly Icons = Icons;
}
