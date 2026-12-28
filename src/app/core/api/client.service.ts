import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

/**
 * Thin HttpClient wrapper centralizing base URL, auth header, and timeout
 * for every *real* backend call. Mock mode never touches this.
 *
 * To add auth once a backend exists: set `authToken` (e.g. from a login
 * flow) and it's attached to every request automatically.
 */
@Injectable({ providedIn: 'root' })
export class ApiClientService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = environment.apiBaseUrl;

  authToken: string | null = null;

  private authHeaders(): Record<string, string> {
    return this.authToken ? { Authorization: `Bearer ${this.authToken}` } : {};
  }

  get<T>(path: string, params?: Record<string, string>) {
    return this.http.get<T>(`${this.baseUrl}${path}`, {
      headers: this.authHeaders(),
      params,
    });
  }

  post<T>(path: string, body: unknown) {
    return this.http.post<T>(`${this.baseUrl}${path}`, body, {
      headers: this.authHeaders(),
    });
  }

  delete<T>(path: string) {
    return this.http.delete<T>(`${this.baseUrl}${path}`, {
      headers: this.authHeaders(),
    });
  }

  postFormData<T>(path: string, formData: FormData) {
    return this.http.post<T>(`${this.baseUrl}${path}`, formData, {
      headers: this.authHeaders(),
      reportProgress: true,
      observe: 'events',
    });
  }

  /**
   * Real token/SSE-style streaming for a future backend: reads the response
   * body as a `ReadableStream` so tokens can be rendered as they arrive,
   * instead of waiting for the full response. Expects newline-delimited
   * JSON chunks; adjust `onChunk`'s parsing to match your backend's framing.
   */
  async streamPost(
    path: string,
    body: unknown,
    onChunk: (raw: string) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...this.authHeaders() },
      body: JSON.stringify(body),
      signal,
    });
    if (!response.ok || !response.body) {
      throw new Error(`Stream request failed: ${response.status}`);
    }
    if (response.headers.get('Content-Type')?.includes('text/html')) {
      throw new Error(
        'The chat API returned an HTML page instead of a stream. Set apiBaseUrl to the deployed backend URL, not the Amplify frontend URL.',
      );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      onChunk(decoder.decode(value, { stream: true }));
    }
    const finalChunk = decoder.decode();
    if (finalChunk) onChunk(finalChunk);
  }
}
