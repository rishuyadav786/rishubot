import { Component, input } from '@angular/core';
import { LucideDynamicIcon, LucideIconInput } from '@lucide/angular';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [LucideDynamicIcon],
  template: `<svg
    [lucideIcon]="icon()"
    [size]="size()"
    [strokeWidth]="strokeWidth()"
    [class]="cssClass()"
  ></svg>`,
})
export class IconComponent {
  readonly icon = input.required<LucideIconInput>();
  readonly size = input<number | string>(20);
  readonly strokeWidth = input<number | string>(2);
  readonly cssClass = input<string>('', { alias: 'class' });
}
