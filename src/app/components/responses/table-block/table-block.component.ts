import { Component, input } from '@angular/core';

@Component({
  selector: 'app-table-block',
  standalone: true,
  template: `
    <div class="my-2 overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)]">
      <table class="w-full text-sm border-collapse">
        <thead>
          <tr>
            @for (header of headers(); track $index) {
              <th class="bg-[var(--surface-hover)] border-b border-[var(--border)] px-3 py-2 text-left font-semibold">{{ header }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track $index) {
            <tr class="border-b border-[var(--border-subtle)] last:border-0">
              @for (cell of row; track $index) {
                <td class="px-3 py-2">{{ cell }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class TableBlockComponent {
  readonly headers = input.required<string[]>();
  readonly rows = input.required<string[][]>();
}
