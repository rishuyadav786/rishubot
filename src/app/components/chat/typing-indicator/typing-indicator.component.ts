import { Component } from '@angular/core';

@Component({
  selector: 'app-typing-indicator',
  standalone: true,
  template: `
    <div class="flex items-center gap-1 px-1 py-2" aria-label="Assistant is responding">
      <span class="typing-dot w-1.5 h-1.5 rounded-full bg-[var(--text-faint)]" style="animation-delay: 0ms"></span>
      <span class="typing-dot w-1.5 h-1.5 rounded-full bg-[var(--text-faint)]" style="animation-delay: 160ms"></span>
      <span class="typing-dot w-1.5 h-1.5 rounded-full bg-[var(--text-faint)]" style="animation-delay: 320ms"></span>
    </div>
  `,
})
export class TypingIndicatorComponent {}
