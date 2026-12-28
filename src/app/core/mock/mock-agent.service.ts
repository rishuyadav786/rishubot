import { Injectable } from '@angular/core';
import { ResponseBlock, TextBlock } from '../models/message.model';
import { generateTextResponse } from './mock-responses/text.generator';
import { generateCodeResponse } from './mock-responses/code.generator';
import { generateMathResponse } from './mock-responses/math.generator';
import { generateDiagramResponse } from './mock-responses/diagram.generator';
import { generateChartResponse } from './mock-responses/chart.generator';
import { generateStepsResponse } from './mock-responses/steps.generator';
import { generateImageResponse } from './mock-responses/image.generator';

type Generator = (prompt: string) => ResponseBlock[];

const ROUTES: { test: RegExp; generate: Generator }[] = [
  { test: /\b(code|function|script|bug|debug|algorithm|component|regex|sql|query|program)\b/i, generate: generateCodeResponse },
  { test: /\b(diagram|flowchart|sequence diagram|architecture|process flow|mermaid)\b/i, generate: generateDiagramResponse },
  { test: /\b(chart|graph|plot|visuali[sz]e|trend|pie|donut)\b/i, generate: generateChartResponse },
  { test: /\b(calculate|math|equation|solve|sum of|average|integral|derivative|\d+\s*[*+/^-]\s*\d+)\b/i, generate: generateMathResponse },
  { test: /\b(image|picture|photo|draw|generate.*(image|art|logo))\b/i, generate: generateImageResponse },
  { test: /\b(how to|steps|guide|tutorial|instructions|walk me through)\b/i, generate: generateStepsResponse },
];

function routePrompt(prompt: string): ResponseBlock[] {
  const route = ROUTES.find((r) => r.test.test(prompt));
  return route ? route.generate(prompt) : generateTextResponse(prompt);
}

export interface StreamHandlers {
  onBlocks: (blocks: ResponseBlock[]) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

export interface StreamHandle {
  stop: () => void;
}

const WORD_CHUNK_DELAY_MS = 28;
const BLOCK_PAUSE_MS = 260;

@Injectable({ providedIn: 'root' })
export class MockAgentService {
  /** Simulated token-by-token streaming over a generated set of response blocks. */
  streamResponse(prompt: string, handlers: StreamHandlers): StreamHandle {
    const finalBlocks = routePrompt(prompt);
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const run = async () => {
      const revealed: ResponseBlock[] = [];

      for (const block of finalBlocks) {
        if (stopped) return;

        if (block.type === 'text') {
          const words = block.markdown.split(/(\s+)/);
          let partial = '';
          const liveBlock: TextBlock = { type: 'text', markdown: '' };
          revealed.push(liveBlock);

          for (const word of words) {
            if (stopped) return;
            partial += word;
            liveBlock.markdown = partial;
            handlers.onBlocks([...revealed]);
            await wait(WORD_CHUNK_DELAY_MS, (t) => (timer = t));
          }
        } else {
          await wait(BLOCK_PAUSE_MS, (t) => (timer = t));
          if (stopped) return;
          revealed.push(block);
          handlers.onBlocks([...revealed]);
        }
      }

      if (!stopped) handlers.onDone();
    };

    void run();

    return {
      stop: () => {
        stopped = true;
        if (timer) clearTimeout(timer);
        handlers.onDone();
      },
    };
  }
}

function wait(ms: number, registerTimer: (t: ReturnType<typeof setTimeout>) => void): Promise<void> {
  return new Promise((resolve) => registerTimer(setTimeout(resolve, ms)));
}
