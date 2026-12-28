import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiClientService } from './client.service';
import { MockAgentService, StreamHandle, StreamHandlers } from '../mock/mock-agent.service';
import { AiModel, PLACEHOLDER_MODELS } from '../models/agent.model';
import { ResponseBlock } from '../models/message.model';

export interface SendMessageRequest {
  conversationId: string;
  prompt: string;
  modelId: string;
  attachmentIds?: string[];
}

/**
 * Single seam between the UI and "an AI". In mock mode every call resolves
 * against `MockAgentService`. Flip `environment.useMockApi` to `false` and
 * point `apiBaseUrl` at a real backend — nothing in `ChatStore` or the
 * components needs to change, they only depend on this class's public API.
 */
@Injectable({ providedIn: 'root' })
export class AgentService {
  private readonly client = inject(ApiClientService);
  private readonly mock = inject(MockAgentService);

  streamMessage(request: SendMessageRequest, handlers: StreamHandlers): StreamHandle {
    if (environment.useMockApi) {
      return this.mock.streamResponse(request.prompt, handlers);
    }

    const controller = new AbortController();
    let buffer = '';

    const processLine = (line: string) => {
      if (!line.trim()) return;
      const parsed = JSON.parse(line) as { blocks?: ResponseBlock[] };
      if (!Array.isArray(parsed.blocks)) {
        throw new Error('The chat API returned an invalid stream response.');
      }
      handlers.onBlocks(parsed.blocks);
    };

    this.client
      .streamPost(
        '/chat/stream',
        request,
        (rawChunk) => {
          // Expected framing: newline-delimited JSON objects shaped like
          // `{ "blocks": ResponseBlock[] }` per chunk. Adjust to match your
          // backend's actual streaming protocol (SSE, NDJSON, etc.).
          buffer += rawChunk;
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';
          for (const line of lines) processLine(line);
        },
        controller.signal,
      )
      .then(() => {
        if (buffer.trim()) processLine(buffer);
        handlers.onDone();
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          handlers.onDone();
          return;
        }
        handlers.onError(error instanceof Error ? error.message : 'The chat request failed.');
      });

    return { stop: () => controller.abort() };
  }

  getAvailableModels(): Observable<AiModel[]> {
    if (environment.useMockApi) return of(PLACEHOLDER_MODELS);
    return this.client.get<AiModel[]>('/models');
  }
}
