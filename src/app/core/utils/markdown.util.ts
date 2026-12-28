import { marked } from 'marked';
import DOMPurify from 'dompurify';

marked.setOptions({ gfm: true, breaks: true });

/**
 * Markdown -> sanitized HTML. Deliberately does NOT hook marked's renderer
 * for code highlighting (that API has moved around across marked majors);
 * instead it relies on marked's default `<pre><code class="language-x">`
 * output and lets Prism highlight those elements client-side after the
 * sanitized HTML is inserted into the DOM (see MarkdownBlockComponent).
 */
export function renderMarkdownToHtml(markdown: string): string {
  const rawHtml = marked.parse(markdown, { async: false }) as string;
  return DOMPurify.sanitize(rawHtml, {
    ADD_ATTR: ['target', 'rel'],
  });
}
