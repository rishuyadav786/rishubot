import { ResponseBlock } from '../../models/message.model';

const OPENERS = [
  "Here's a clear breakdown of that:",
  "Good question — let's dig in:",
  "Happy to help with that. Here's what matters:",
  "Sure, here's a concise answer:",
];

export function generateTextResponse(prompt: string): ResponseBlock[] {
  const opener = OPENERS[Math.abs(hash(prompt)) % OPENERS.length];
  const topic = prompt.trim().replace(/[?.!]+$/, '');

  return [
    {
      type: 'text',
      markdown: [
        `${opener}`,
        '',
        `Regarding **"${topic.length > 80 ? topic.slice(0, 80) + '…' : topic}"** — this is a mock response from the built-in demo engine, so treat the specifics as illustrative rather than factual.`,
        '',
        '### Key points',
        '- This frontend is fully wired for rich content: code, math, diagrams, charts, images, and step-by-step guides.',
        '- Connect a real backend in `core/api` to replace these canned answers with actual model output.',
        '- Ask things like *"write a function"*, *"explain with a diagram"*, *"chart this data"*, *"calculate 42 * 18"*, or *"give me step-by-step instructions"* to see the other response types.',
        '',
        '> Everything you see rendering here — markdown, lists, blockquotes — goes through the same sanitized Markdown pipeline a real LLM response would use.',
      ].join('\n'),
    },
  ];
}

function hash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h << 5) - h + input.charCodeAt(i);
  return h;
}
