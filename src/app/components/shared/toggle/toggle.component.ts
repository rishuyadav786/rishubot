import { Component, EventEmitter, Output, input } from '@angular/core';

@Component({
  selector: 'app-toggle',
  standalone: true,
  template: `
    <button
      type="button"
      role="switch"
      [attr.aria-checked]="checked()"
      class="focus-ring relative inline-flex items-center w-10 h-6 rounded-full transition-colors shrink-0"
      [style.background]="checked() ? 'var(--accent)' : 'var(--surface-active)'"
      (click)="toggled.emit(!checked())"
    >
      <span
        class="absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform"
        [style.transform]="checked() ? 'translateX(16px)' : 'translateX(0)'"
      ></span>
    </button>
  `,
})
export class ToggleComponent {
  readonly checked = input(false);
  @Output() toggled = new EventEmitter<boolean>();
}
