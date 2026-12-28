import { Component, ElementRef, EventEmitter, Output, ViewChild } from '@angular/core';
import { PopoverComponent } from '../../shared/popover/popover.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';

@Component({
  selector: 'app-attachment-menu',
  standalone: true,
  imports: [PopoverComponent, IconComponent],
  template: `
    <app-popover>
      <button trigger type="button" class="icon-btn focus-ring p-2" aria-label="Attach files">
        <app-icon [icon]="Icons.paperclip" [size]="18" />
      </button>
      <div panel class="min-w-[190px] text-sm">
        <button type="button" class="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--surface-hover)] text-left" (click)="fileInput.click()">
          <app-icon [icon]="Icons.file" [size]="15" />
          Upload files
        </button>
        <button type="button" class="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--surface-hover)] text-left" (click)="imageInput.click()">
          <app-icon [icon]="Icons.image" [size]="15" />
          Upload images
        </button>
        <button type="button" class="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--surface-hover)] text-left" (click)="cameraRequested.emit()">
          <app-icon [icon]="Icons.camera" [size]="15" />
          Take photo
        </button>
      </div>
    </app-popover>
    <input
      #fileInput
      type="file"
      multiple
      class="hidden"
      accept=".pdf,.docx,.txt,.csv,.xlsx,image/png,image/jpeg,image/webp"
      (change)="onFilesSelected($event)"
    />
    <input #imageInput type="file" multiple accept="image/png,image/jpeg,image/webp" class="hidden" (change)="onFilesSelected($event)" />
  `,
})
export class AttachmentMenuComponent {
  @Output() filesSelected = new EventEmitter<File[]>();
  @Output() cameraRequested = new EventEmitter<void>();

  @ViewChild('fileInput') fileInputRef?: ElementRef<HTMLInputElement>;
  @ViewChild('imageInput') imageInputRef?: ElementRef<HTMLInputElement>;

  protected readonly Icons = Icons;

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) this.filesSelected.emit(Array.from(input.files));
    input.value = '';
  }
}
