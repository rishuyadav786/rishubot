export type MessageRole = 'user' | 'assistant' | 'system';
export type MessageStatus = 'pending' | 'streaming' | 'complete' | 'error' | 'stopped';

export interface Attachment {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  kind: 'image' | 'file';
  /** Local object URL for preview; never sent anywhere until a real upload endpoint exists. */
  previewUrl?: string;
  /** Always false until a backend actually ran AI analysis over the file. */
  analyzed: boolean;
}

/** Discriminated union of every rich-content block the response renderer understands. */
export type ResponseBlock =
  | TextBlock
  | CodeBlock
  | MathBlock
  | DiagramBlock
  | ChartBlock
  | ImageBlock
  | StepsBlock
  | TableBlock;

export interface TextBlock {
  type: 'text';
  markdown: string;
}

export interface CodeBlock {
  type: 'code';
  language: string;
  code: string;
  filename?: string;
}

export interface MathBlock {
  type: 'math';
  title?: string;
  expression: string;
  steps?: string[];
  resultLabel?: string;
}

export interface DiagramBlock {
  type: 'diagram';
  diagramType: 'flowchart' | 'sequence' | 'architecture' | 'process';
  title?: string;
  /** Raw Mermaid definition source. */
  definition: string;
}

export interface ChartSeries {
  name: string;
  data: number[];
}

export interface ChartBlock {
  type: 'chart';
  chartType: 'bar' | 'line' | 'pie' | 'donut';
  title?: string;
  categories?: string[];
  series: ChartSeries[];
}

export interface ImageItem {
  url: string;
  alt?: string;
  caption?: string;
  /** True for AI-generated placeholder images, false for user-attached ones. */
  generated?: boolean;
}

export interface ImageBlock {
  type: 'image';
  images: ImageItem[];
}

export interface StepItem {
  title: string;
  content: string;
}

export interface StepsBlock {
  type: 'steps';
  title?: string;
  layout: 'numbered' | 'timeline' | 'expandable';
  items: StepItem[];
}

export interface TableBlock {
  type: 'table';
  headers: string[];
  rows: string[][];
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: MessageRole;
  /** Raw text as typed/spoken by the user, or a plain-text fallback for assistant messages. */
  content: string;
  attachments: Attachment[];
  /** Structured rich content for assistant messages; absent for plain user messages. */
  blocks?: ResponseBlock[];
  createdAt: number;
  status: MessageStatus;
  liked?: 'up' | 'down' | null;
  modelId?: string;
}
