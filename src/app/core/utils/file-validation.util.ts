export const ACCEPTED_FILE_EXTENSIONS = [
  '.pdf',
  '.docx',
  '.txt',
  '.csv',
  '.xlsx',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
] as const;

export const ACCEPTED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/csv',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/png',
  'image/jpeg',
  'image/webp',
];

export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25MB

export interface FileValidationResult {
  valid: boolean;
  reason?: string;
}

export function validateFile(file: File): FileValidationResult {
  const extension = '.' + (file.name.split('.').pop() ?? '').toLowerCase();
  const extensionOk = (ACCEPTED_FILE_EXTENSIONS as readonly string[]).includes(extension);
  const mimeOk = file.type === '' || ACCEPTED_MIME_TYPES.includes(file.type);

  if (!extensionOk && !mimeOk) {
    return { valid: false, reason: `"${file.name}" is not a supported file type.` };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { valid: false, reason: `"${file.name}" exceeds the 25MB size limit.` };
  }
  return { valid: true };
}

export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/');
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
