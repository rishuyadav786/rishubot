import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ApiClientService } from './client.service';
import { Attachment } from '../models/message.model';
import { generateId } from '../utils/id.util';
import { isImageFile } from '../utils/file-validation.util';

export interface UploadHandlers {
  onProgress: (percent: number) => void;
  onDone: (attachment: Attachment) => void;
  onError: (message: string) => void;
}

@Injectable({ providedIn: 'root' })
export class UploadService {
  private readonly client = inject(ApiClientService);

  upload(file: File, handlers: UploadHandlers): { cancel: () => void } {
    if (environment.useMockApi) {
      return this.mockUpload(file, handlers);
    }

    const formData = new FormData();
    formData.append('file', file);
    const sub = this.client.postFormData('/uploads', formData).subscribe({
      next: (event: any) => {
        if (event.type === 1 && event.total) {
          handlers.onProgress(Math.round((event.loaded / event.total) * 100));
        } else if (event.type === 4) {
          handlers.onDone(event.body as Attachment);
        }
      },
      error: (err) => handlers.onError(err?.message ?? 'Upload failed'),
    });
    return { cancel: () => sub.unsubscribe() };
  }

  private mockUpload(file: File, handlers: UploadHandlers): { cancel: () => void } {
    let cancelled = false;
    let progress = 0;
    const previewUrl = isImageFile(file) ? URL.createObjectURL(file) : undefined;

    const tick = () => {
      if (cancelled) return;
      progress = Math.min(100, progress + 15 + Math.random() * 20);
      handlers.onProgress(Math.round(progress));
      if (progress >= 100) {
        handlers.onDone({
          id: generateId('att'),
          name: file.name,
          size: file.size,
          mimeType: file.type || 'application/octet-stream',
          kind: isImageFile(file) ? 'image' : 'file',
          previewUrl,
          analyzed: false,
        });
        return;
      }
      setTimeout(tick, 120 + Math.random() * 150);
    };
    setTimeout(tick, 100);

    return { cancel: () => (cancelled = true) };
  }
}
