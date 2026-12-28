import { Component, EventEmitter, Output, input } from '@angular/core';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';
import { formatFileSize } from '../../../core/utils/file-validation.util';
import { Attachment } from '../../../core/models/message.model';

export type PendingAttachment = Attachment & {
  progress: number;
  done: boolean;
  error?: string;
};

@Component({
  selector: 'app-file-preview',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="flex flex-wrap gap-2">
      @for (item of items(); track item.id) {
        <div class="relative flex items-center gap-2 pl-2 pr-7 py-1.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] text-xs max-w-[220px]">
          @if (item.kind === 'image' && item.previewUrl) {
            <img [src]="item.previewUrl" alt="" class="w-7 h-7 rounded object-cover shrink-0" />
          } @else {
            <app-icon [icon]="Icons.fileText" [size]="15" class="shrink-0 text-[var(--text-muted)]" />
          }
          <div class="min-w-0">
            <p class="truncate font-medium">{{ item.name }}</p>
            @if (item.error) {
              <p class="text-red-400 truncate">{{ item.error }}</p>
            } @else if (!item.done) {
              <p class="text-[var(--text-faint)]">Uploading {{ item.progress }}%</p>
            } @else {
              <p class="text-[var(--text-faint)]">{{ formatFileSize(item.size) }} · not analyzed by AI</p>
            }
          </div>
          <button
            type="button"
            class="icon-btn focus-ring absolute right-1 top-1 p-0.5"
            (click)="remove.emit(item.id)"
            aria-label="Remove attachment"
          >
            <app-icon [icon]="Icons.x" [size]="12" />
          </button>
        </div>
      }
    </div>
  `,
})
export class FilePreviewComponent {
  readonly items = input.required<PendingAttachment[]>();
  @Output() remove = new EventEmitter<string>();
  protected readonly Icons = Icons;
  protected readonly formatFileSize = formatFileSize;
}
