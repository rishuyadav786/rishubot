import { Component, ElementRef, EventEmitter, Output, ViewChild, signal } from '@angular/core';
import { ModalComponent } from '../../shared/modal/modal.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';

@Component({
  selector: 'app-camera-capture',
  standalone: true,
  imports: [ModalComponent, IconComponent],
  template: `
    <app-modal title="Take a photo" maxWidthClass="max-w-md" (close)="handleClose()">
      <div class="p-4 flex flex-col items-center gap-4">
        @if (error()) {
          <div class="w-full aspect-video rounded-[var(--radius-md)] bg-[var(--surface)] flex flex-col items-center justify-center gap-2 text-center p-4">
            <app-icon [icon]="Icons.camera" [size]="24" class="text-[var(--text-faint)]" />
            <p class="text-sm text-[var(--text-muted)]">{{ error() }}</p>
          </div>
        } @else if (capturedUrl()) {
          <img [src]="capturedUrl()" alt="Captured photo" class="w-full aspect-video object-cover rounded-[var(--radius-md)]" />
        } @else {
          <video #videoEl class="w-full aspect-video object-cover rounded-[var(--radius-md)] bg-black" autoplay muted playsinline></video>
        }
        <canvas #canvasEl class="hidden"></canvas>

        <div class="flex gap-2 w-full">
          @if (error()) {
            <button type="button" class="focus-ring flex-1 px-3 py-2 rounded-[var(--radius-md)] text-sm hover:bg-[var(--surface-hover)]" (click)="handleClose()">Close</button>
          } @else if (capturedUrl()) {
            <button type="button" class="focus-ring flex-1 px-3 py-2 rounded-[var(--radius-md)] text-sm hover:bg-[var(--surface-hover)]" (click)="retake()">
              Retake
            </button>
            <button type="button" class="btn-accent focus-ring flex-1 px-3 py-2 rounded-[var(--radius-md)] text-sm font-medium" (click)="attach()">
              Use photo
            </button>
          } @else {
            <button type="button" class="btn-accent focus-ring flex-1 px-3 py-2 rounded-[var(--radius-md)] text-sm font-medium flex items-center justify-center gap-2" (click)="capture()">
              <app-icon [icon]="Icons.camera" [size]="16" />
              Capture
            </button>
          }
        </div>
      </div>
    </app-modal>
  `,
})
export class CameraCaptureComponent {
  @Output() captured = new EventEmitter<File>();
  @Output() closed = new EventEmitter<void>();

  @ViewChild('videoEl') videoEl?: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasEl') canvasEl?: ElementRef<HTMLCanvasElement>;

  protected readonly Icons = Icons;
  protected readonly error = signal<string | null>(null);
  protected readonly capturedUrl = signal<string | null>(null);
  private stream: MediaStream | null = null;
  private capturedBlob: Blob | null = null;

  async ngAfterViewInit(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (this.videoEl) this.videoEl.nativeElement.srcObject = this.stream;
    } catch {
      this.error.set('Camera access was denied or is unavailable. Check your browser permissions.');
    }
  }

  capture(): void {
    const video = this.videoEl?.nativeElement;
    const canvas = this.canvasEl?.nativeElement;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      this.capturedBlob = blob;
      this.capturedUrl.set(URL.createObjectURL(blob));
    }, 'image/jpeg', 0.92);
  }

  retake(): void {
    this.capturedUrl.set(null);
    this.capturedBlob = null;
  }

  attach(): void {
    if (!this.capturedBlob) return;
    this.captured.emit(new File([this.capturedBlob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' }));
    this.handleClose();
  }

  handleClose(): void {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.closed.emit();
  }
}
