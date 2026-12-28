import { Component, input } from '@angular/core';
import { ResponseBlock } from '../../../core/models/message.model';
import { MarkdownBlockComponent } from '../markdown-block/markdown-block.component';
import { CodeBlockComponent } from '../code-block/code-block.component';
import { MathBlockComponent } from '../math-block/math-block.component';
import { DiagramBlockComponent } from '../diagram-block/diagram-block.component';
import { ChartBlockComponent } from '../chart-block/chart-block.component';
import { ImageBlockComponent } from '../image-block/image-block.component';
import { StepsBlockComponent } from '../steps-block/steps-block.component';
import { TableBlockComponent } from '../table-block/table-block.component';

/**
 * Single entry point for rendering AI responses. Add a new block `type` in
 * `message.model.ts` + a renderer component, then one more `@case` here —
 * nothing else in the app needs to know about it.
 */
@Component({
  selector: 'app-response-renderer',
  standalone: true,
  imports: [
    MarkdownBlockComponent,
    CodeBlockComponent,
    MathBlockComponent,
    DiagramBlockComponent,
    ChartBlockComponent,
    ImageBlockComponent,
    StepsBlockComponent,
    TableBlockComponent,
  ],
  template: `
    @for (block of blocks(); track $index) {
      @switch (block.type) {
        @case ('text') {
          <app-markdown-block [markdown]="block.markdown" />
        }
        @case ('code') {
          <app-code-block [code]="block.code" [language]="block.language" [filename]="block.filename" />
        }
        @case ('math') {
          <app-math-block [title]="block.title" [expression]="block.expression" [steps]="block.steps" [resultLabel]="block.resultLabel" />
        }
        @case ('diagram') {
          <app-diagram-block [title]="block.title" [definition]="block.definition" />
        }
        @case ('chart') {
          <app-chart-block [title]="block.title" [chartType]="block.chartType" [categories]="block.categories" [series]="block.series" />
        }
        @case ('image') {
          <app-image-block [images]="block.images" />
        }
        @case ('steps') {
          <app-steps-block [title]="block.title" [layout]="block.layout" [items]="block.items" />
        }
        @case ('table') {
          <app-table-block [headers]="block.headers" [rows]="block.rows" />
        }
      }
    }
  `,
})
export class ResponseRendererComponent {
  readonly blocks = input.required<ResponseBlock[]>();
}
