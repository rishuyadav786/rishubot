import { ResponseBlock } from '../../models/message.model';

export function generateStepsResponse(prompt: string): ResponseBlock[] {
  const lower = prompt.toLowerCase();
  const layout = lower.includes('timeline') ? 'timeline' : lower.includes('detail') ? 'expandable' : 'numbered';

  return [
    { type: 'text', markdown: "Here's a step-by-step guide:" },
    {
      type: 'steps',
      title: 'Getting started',
      layout,
      items: [
        { title: 'Define the goal', content: 'Write one sentence describing exactly what "done" looks like before touching any code.' },
        { title: 'Break it into parts', content: 'Split the work into pieces you could each finish in under an hour.' },
        { title: 'Build the smallest version first', content: 'Get something end-to-end working before polishing any single part.' },
        { title: 'Test as you go', content: 'Verify each piece works before stacking the next one on top of it.' },
        { title: 'Review and refine', content: 'Once it works, simplify — remove anything that turned out unnecessary.' },
      ],
    },
  ];
}
