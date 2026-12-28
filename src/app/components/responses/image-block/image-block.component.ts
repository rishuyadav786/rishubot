import { Component, input, signal } from '@angular/core';
import { ImageItem } from '../../../core/models/message.model';
import { ModalComponent } from '../../shared/modal/modal.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';

@Component({
  selector: 'app-image-block',
  standalone: true,
  imports: [ModalComponent, IconComponent],
  template: `
    <div class="grid gap-2 my-2" [style.gridTemplateColumns]="'repeat(' + Math.min(images().length, 3) + ', 1fr)'">
      @for (image of images(); track $index) {
        <button
          type="button"
          class="focus-ring group relative rounded-[var(--radius-md)] overflow-hidden border border-[var(--border)] aspect-[4/3]"
          (click)="lightboxIndex.set($index)"
        >
          <img [src]="image.url" [alt]="image.alt ?? ''" class="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
          <div class="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
            <app-icon [icon]="Icons.maximize2" [size]="18" class="text-white opacity-0 group-hover:opacity-100" />
          </div>
          @if (image.generated) {
            <span class="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-black/60 text-white">Placeholder</span>
          }
        </button>
      }
    </div>

    @if (lightboxIndex() !== null) {
      <app-modal maxWidthClass="max-w-2xl" (close)="lightboxIndex.set(null)">
        <div class="p-4 flex flex-col items-center gap-3">
          <img [src]="images()[lightboxIndex()!].url" [alt]="images()[lightboxIndex()!].alt ?? ''" class="max-h-[60vh] rounded-[var(--radius-md)]" />
          @if (images()[lightboxIndex()!].caption) {
            <p class="text-sm text-[var(--text-muted)] text-center">{{ images()[lightboxIndex()!].caption }}</p>
          }
          @if (images().length > 1) {
            <div class="flex items-center gap-3">
              <button type="button" class="icon-btn focus-ring p-2" (click)="step(-1)" aria-label="Previous image">
                <app-icon [icon]="Icons.arrowLeft" [size]="16" />
              </button>
              <span class="text-xs text-[var(--text-faint)]">{{ lightboxIndex()! + 1 }} / {{ images().length }}</span>
              <button type="button" class="icon-btn focus-ring p-2" (click)="step(1)" aria-label="Next image">
                <app-icon [icon]="Icons.arrowRight" [size]="16" />
              </button>
            </div>
          }
        </div>
      </app-modal>
    }
  `,
})
export class ImageBlockComponent {
  readonly images = input.required<ImageItem[]>();
  readonly lightboxIndex = signal<number | null>(null);
  protected readonly Icons = Icons;
  protected readonly Math = Math;

  step(delta: number): void {
    const len = this.images().length;
    this.lightboxIndex.update((i) => (i === null ? null : (i + delta + len) % len));
  }
}
