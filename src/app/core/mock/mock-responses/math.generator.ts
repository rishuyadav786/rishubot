import { ResponseBlock } from '../../models/message.model';

/** Finds the first safe arithmetic expression (digits, + - * / ^ ( ) . only) in the prompt. */
function extractExpression(prompt: string): string | null {
  const match = prompt.match(/[\d.\s+\-*/^()]{3,}/);
  if (!match) return null;
  const candidate = match[0].trim();
  return /\d/.test(candidate) ? candidate : null;
}

function safeEvaluate(expression: string): number | null {
  const sanitized = expression.replace(/\^/g, '**');
  if (!/^[\d.\s+\-*/().]+$/.test(sanitized)) return null;
  try {
    // eslint-disable-next-line no-new-func
    const result = Function(`"use strict"; return (${sanitized});`)();
    return typeof result === 'number' && Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

export function generateMathResponse(prompt: string): ResponseBlock[] {
  const expression = extractExpression(prompt);
  const result = expression ? safeEvaluate(expression) : null;

  if (expression && result !== null) {
    return [
      { type: 'text', markdown: "Here's the calculation, worked through step by step:" },
      {
        type: 'math',
        title: 'Calculation',
        expression: `${expression.replace(/\s+/g, '')} = ${formatNumber(result)}`,
        steps: [
          `Start with the expression: \\(${expression.replace(/\s+/g, '')}\\)`,
          'Apply standard operator precedence (parentheses, then \\(\\times\\)/\\(\\div\\), then \\(+\\)/\\(-\\)).',
          `Result: \\(${formatNumber(result)}\\)`,
        ],
        resultLabel: formatNumber(result),
      },
    ];
  }

  return [
    { type: 'text', markdown: "Here's a worked example — try asking with real numbers (e.g. *\"what is 42 * 18\"*) and I'll compute it live:" },
    {
      type: 'math',
      title: 'Quadratic formula',
      expression: 'x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
      steps: [
        'Identify coefficients \\(a\\), \\(b\\), and \\(c\\) from \\(ax^2 + bx + c = 0\\).',
        'Compute the discriminant \\(\\Delta = b^2 - 4ac\\).',
        'If \\(\\Delta \\geq 0\\), substitute into the formula to get both roots.',
      ],
      resultLabel: 'x₁, x₂',
    },
  ];
}

function formatNumber(n: number): string {
  return Number.isInteger(n) ? n.toString() : n.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
}
