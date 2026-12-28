export type ModelCategory = 'general' | 'reasoning' | 'fast' | 'coding' | 'vision';

export interface AiModel {
  id: string;
  name: string;
  category: ModelCategory;
  description: string;
  contextWindow: number;
}

/**
 * Placeholder catalogue. Replace with whatever `getAvailableModels()`
 * returns from the real backend — components only depend on `AiModel`,
 * not on this list.
 */
export const PLACEHOLDER_MODELS: AiModel[] = [
  {
    id: 'rishu-general',
    name: 'Rishu General',
    category: 'general',
    description: 'Balanced model for everyday conversation and tasks.',
    contextWindow: 128000,
  },
  {
    id: 'rishu-reasoning',
    name: 'Rishu Reasoning',
    category: 'reasoning',
    description: 'Slower, deliberate model tuned for complex multi-step problems.',
    contextWindow: 200000,
  },
  {
    id: 'rishu-fast',
    name: 'Rishu Fast',
    category: 'fast',
    description: 'Low-latency model for quick answers and drafts.',
    contextWindow: 64000,
  },
  {
    id: 'rishu-code',
    name: 'Rishu Code',
    category: 'coding',
    description: 'Specialized for code generation, review, and debugging.',
    contextWindow: 256000,
  },
  {
    id: 'rishu-vision',
    name: 'Rishu Vision',
    category: 'vision',
    description: 'Understands images and diagrams alongside text.',
    contextWindow: 128000,
  },
];
