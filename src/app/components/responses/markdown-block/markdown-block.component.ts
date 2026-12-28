import { Component, ElementRef, ViewEncapsulation, computed, effect, inject, input } from '@angular/core';
import Prism from 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-markup';
import { renderMarkdownToHtml } from '../../../core/utils/markdown.util';

@Component({
  selector: 'app-markdown-block',
  standalone: true,
  // Content is raw sanitized HTML via [innerHTML], not Angular-compiled
  // template nodes, so emulated style scoping (which only tags
  // template-declared elements) can never match it. Disable encapsulation
  // for this component only; the `.markdown-content` class keeps the rules
  // scoped in practice.
  encapsulation: ViewEncapsulation.None,
  template: `<div class="markdown-content text-[15px] leading-relaxed" [innerHTML]="html()"></div>`,
  styles: [
    `
      .markdown-content h1,
      .markdown-content h2,
      .markdown-content h3 {
        font-weight: 600;
        margin: 0.9em 0 0.4em;
        line-height: 1.3;
      }
      .markdown-content h1 {
        font-size: 1.3em;
      }
      .markdown-content h2 {
        font-size: 1.15em;
      }
      .markdown-content h3 {
        font-size: 1.05em;
      }
      .markdown-content p {
        margin: 0.5em 0;
      }
      .markdown-content ul,
      .markdown-content ol {
        margin: 0.4em 0;
        padding-left: 1.4em;
      }
      .markdown-content li {
        margin: 0.2em 0;
      }
      .markdown-content a {
        color: var(--accent);
        text-decoration: underline;
      }
      .markdown-content blockquote {
        border-left: 2px solid var(--accent);
        background: var(--accent-soft);
        padding: 0.5em 0.9em;
        margin: 0.6em 0;
        border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
      }
      .markdown-content code {
        background: var(--surface-hover);
        padding: 0.15em 0.4em;
        border-radius: 0.3em;
        font-size: 0.9em;
      }
      .markdown-content pre {
        background: var(--surface);
        border: 1px solid var(--border);
        padding: 0.8em 1em;
        border-radius: var(--radius-md);
        overflow-x: auto;
        margin: 0.6em 0;
      }
      .markdown-content pre code {
        background: none;
        padding: 0;
      }
      .markdown-content table {
        width: 100%;
        border-collapse: collapse;
        margin: 0.6em 0;
        font-size: 0.92em;
      }
      .markdown-content th,
      .markdown-content td {
        border: 1px solid var(--border);
        padding: 0.45em 0.7em;
        text-align: left;
      }
      .markdown-content th {
        background: var(--surface-hover);
      }
      .markdown-content hr {
        border: none;
        border-top: 1px solid var(--border);
        margin: 1em 0;
      }
    `,
  ],
})
export class MarkdownBlockComponent {
  readonly markdown = input.required<string>();
  readonly html = computed(() => renderMarkdownToHtml(this.markdown()));

  private readonly elRef = inject(ElementRef<HTMLElement>);

  constructor() {
    effect(() => {
      this.html();
      Prism.highlightAllUnder(this.elRef.nativeElement);
    });
  }
}
