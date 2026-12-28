import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ChatStore } from '../../core/stores/chat.store';
import { IconComponent } from '../../components/shared/icon/icon.component';
import { Icons, IconName } from '../../components/shared/icon/icons';

interface AiTool {
  icon: IconName;
  name: string;
  category: string;
  description: string;
  starterPrompt: string;
}

const TOOLS: AiTool[] = [
  { icon: 'penLine', name: 'Writing Assistant', category: 'Writing', description: 'Draft, edit, and polish any piece of writing.', starterPrompt: 'Help me write a short, friendly product announcement.' },
  { icon: 'code2', name: 'Coding Assistant', category: 'Development', description: 'Generate, review, and debug code in any language.', starterPrompt: 'Write a function to debounce user input.' },
  { icon: 'calculator', name: 'Math Assistant', category: 'Math', description: 'Solve equations with step-by-step explanations.', starterPrompt: 'Calculate the roots of x^2 - 5x + 6 = 0 step by step.' },
  { icon: 'search', name: 'Research Assistant', category: 'Research', description: 'Summarize topics and organize findings.', starterPrompt: 'Summarize the key tradeoffs of microservices vs a monolith.' },
  { icon: 'database', name: 'Data Analyst', category: 'Analytics', description: 'Turn raw numbers into charts and insight.', starterPrompt: 'Chart a comparison of monthly active users this year vs last year.' },
  { icon: 'fileText', name: 'Document Assistant', category: 'Documents', description: 'Summarize and extract key points from text.', starterPrompt: 'Give me step-by-step instructions to structure a project brief.' },
  { icon: 'imagePlus', name: 'Image Generation', category: 'Creative', description: 'Generate visual concepts from a text prompt.', starterPrompt: 'Generate an image of a minimalist productivity app logo.' },
  { icon: 'languages', name: 'Translator', category: 'Language', description: 'Translate and localize text naturally.', starterPrompt: 'Explain the difference between formal and informal tone across languages.' },
];

@Component({
  selector: 'app-explore-page',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="h-full overflow-y-auto">
      <div class="max-w-5xl mx-auto px-6 py-8">
        <h1 class="text-2xl font-semibold tracking-tight mb-1">Explore AI tools</h1>
        <p class="text-sm text-[var(--text-muted)] mb-6">Specialized starting points — each opens a new chat with a tailored prompt.</p>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (tool of tools; track tool.name) {
            <div class="surface rounded-[var(--radius-lg)] p-5 flex flex-col gap-3 hover:bg-[var(--surface-hover)] transition-colors">
              <div class="w-10 h-10 rounded-[var(--radius-md)] flex items-center justify-center" style="background: var(--accent-soft)">
                <app-icon [icon]="Icons[tool.icon]" [size]="19" class="text-[var(--accent)]" />
              </div>
              <div>
                <span class="text-[11px] font-medium uppercase tracking-wide text-[var(--text-faint)]">{{ tool.category }}</span>
                <h3 class="font-semibold text-[15px] mt-0.5">{{ tool.name }}</h3>
                <p class="text-sm text-[var(--text-muted)] mt-1 leading-snug">{{ tool.description }}</p>
              </div>
              <button type="button" class="btn-accent focus-ring mt-1 rounded-[var(--radius-md)] text-sm font-medium h-9" (click)="launch(tool)">
                Launch
              </button>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class ExplorePageComponent {
  protected readonly tools = TOOLS;
  protected readonly Icons = Icons;
  private readonly chatStore = inject(ChatStore);
  private readonly router = inject(Router);

  launch(tool: AiTool): void {
    this.chatStore.sendMessage(tool.starterPrompt);
    const id = this.chatStore.activeConversationId();
    if (id) this.router.navigate(['/chat', id]);
  }
}
