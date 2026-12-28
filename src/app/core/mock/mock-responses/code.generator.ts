import { ResponseBlock } from '../../models/message.model';

const SAMPLES: Record<string, { code: string; filename: string }> = {
  python: {
    filename: 'debounce.py',
    code: `import time\nimport threading\n\ndef debounce(wait_seconds):\n    def decorator(fn):\n        timer = None\n        def wrapped(*args, **kwargs):\n            nonlocal timer\n            if timer:\n                timer.cancel()\n            timer = threading.Timer(wait_seconds, fn, args, kwargs)\n            timer.start()\n        return wrapped\n    return decorator\n\n@debounce(0.5)\ndef on_search(query: str):\n    print(f"Searching for: {query}")`,
  },
  sql: {
    filename: 'top_customers.sql',
    code: `SELECT c.id,\n       c.name,\n       SUM(o.total) AS lifetime_value\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nWHERE o.created_at >= NOW() - INTERVAL '90 days'\nGROUP BY c.id, c.name\nORDER BY lifetime_value DESC\nLIMIT 10;`,
  },
  typescript: {
    filename: 'debounce.ts',
    code: `export function debounce<Args extends unknown[]>(\n  fn: (...args: Args) => void,\n  waitMs: number,\n): (...args: Args) => void {\n  let timer: ReturnType<typeof setTimeout> | undefined;\n\n  return (...args: Args) => {\n    if (timer) clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), waitMs);\n  };\n}\n\nconst debouncedSearch = debounce((query: string) => {\n  console.log('Searching for:', query);\n}, 300);`,
  },
};

export function generateCodeResponse(prompt: string): ResponseBlock[] {
  const lower = prompt.toLowerCase();
  const lang = lower.includes('python')
    ? 'python'
    : lower.includes('sql') || lower.includes('query')
      ? 'sql'
      : 'typescript';
  const sample = SAMPLES[lang];

  return [
    {
      type: 'text',
      markdown: `Here's a small ${lang} example that covers a common pattern. The mock engine picked **${lang}** based on keywords in your prompt — a real model would tailor this exactly to your request.`,
    },
    {
      type: 'code',
      language: lang,
      filename: sample.filename,
      code: sample.code,
    },
    {
      type: 'text',
      markdown: 'Copy the snippet with the button in the top-right of the code block, or ask me to adjust it.',
    },
  ];
}
