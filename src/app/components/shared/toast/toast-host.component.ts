import { Component, inject } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { ToastService } from './toast.service';
import { IconComponent } from '../icon/icon.component';
import { Icons } from '../icon/icons';

@Component({
  selector: 'app-toast-host',
  standalone: true,
  imports: [IconComponent],
  animations: [
    trigger('toastIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(8px) scale(0.98)' }),
        animate('180ms ease-out', style({ opacity: 1, transform: 'translateY(0) scale(1)' })),
      ]),
      transition(':leave', [animate('140ms ease-in', style({ opacity: 0, transform: 'translateY(4px)' }))]),
    ]),
  ],
  template: `
    <div class="fixed bottom-5 right-5 z-[200] flex flex-col gap-2 w-[min(360px,calc(100vw-2.5rem))]">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          [@toastIn]
          class="surface rounded-[var(--radius-md)] px-4 py-3 shadow-lg flex items-start gap-2.5 text-sm"
          [class.border-l-2]="true"
          [style.borderLeftColor]="
            toast.variant === 'success' ? '#22c55e' : toast.variant === 'error' ? '#ef4444' : 'var(--accent)'
          "
        >
          <app-icon
            [icon]="toast.variant === 'success' ? Icons.circleCheck : toast.variant === 'error' ? Icons.circleX : Icons.info"
            [size]="16"
            class="mt-0.5 shrink-0"
            [style.color]="toast.variant === 'success' ? '#22c55e' : toast.variant === 'error' ? '#ef4444' : 'var(--accent)'"
          />
          <p class="flex-1 text-[var(--text)] leading-snug">{{ toast.message }}</p>
          <button
            type="button"
            class="icon-btn focus-ring p-0.5 shrink-0"
            (click)="toastService.dismiss(toast.id)"
            aria-label="Dismiss"
          >
            <app-icon [icon]="Icons.x" [size]="14" />
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastHostComponent {
  protected readonly toastService = inject(ToastService);
  protected readonly Icons = Icons;
}
