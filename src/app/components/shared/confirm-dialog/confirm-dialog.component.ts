import { Component, EventEmitter, Output, input } from '@angular/core';
import { ModalComponent } from '../modal/modal.component';
import { IconComponent } from '../icon/icon.component';
import { Icons } from '../icon/icons';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [ModalComponent, IconComponent],
  template: `
    <app-modal maxWidthClass="max-w-sm" (close)="cancel.emit()">
      <div class="p-5 flex flex-col gap-4">
        <div class="flex items-center gap-3">
          <div
            class="flex items-center justify-center w-9 h-9 rounded-full shrink-0"
            [style.background]="danger() ? 'color-mix(in srgb, #ef4444 16%, transparent)' : 'var(--accent-soft)'"
          >
            <app-icon
              [icon]="Icons.alertTriangle"
              [size]="18"
              [style.color]="danger() ? '#ef4444' : 'var(--accent)'"
            />
          </div>
          <h3 class="font-semibold text-[15px]">{{ title() }}</h3>
        </div>
        <p class="text-sm text-[var(--text-muted)] leading-relaxed">{{ message() }}</p>
        <div class="flex justify-end gap-2 pt-1">
          <button
            type="button"
            class="focus-ring px-3.5 py-2 rounded-[var(--radius-md)] text-sm font-medium hover:bg-[var(--surface-hover)]"
            (click)="cancel.emit()"
          >
            Cancel
          </button>
          <button
            type="button"
            class="focus-ring px-3.5 py-2 rounded-[var(--radius-md)] text-sm font-medium"
            [class]="danger() ? 'bg-[#ef4444] text-white hover:brightness-110' : 'btn-accent'"
            (click)="confirm.emit()"
          >
            {{ confirmLabel() }}
          </button>
        </div>
      </div>
    </app-modal>
  `,
})
export class ConfirmDialogComponent {
  readonly title = input<string>('Are you sure?');
  readonly message = input<string>('');
  readonly confirmLabel = input<string>('Confirm');
  readonly danger = input<boolean>(false);
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
  protected readonly Icons = Icons;
}
