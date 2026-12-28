import { ChartSeries, ResponseBlock } from '../../models/message.model';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

function randomSeries(name: string, base: number, variance: number): ChartSeries {
  return {
    name,
    data: MONTHS.map(() => Math.round(base + (Math.random() - 0.5) * variance)),
  };
}

export function generateChartResponse(prompt: string): ResponseBlock[] {
  const lower = prompt.toLowerCase();
  const chartType = lower.includes('pie') || lower.includes('donut')
    ? 'donut'
    : lower.includes('line') || lower.includes('trend')
      ? 'line'
      : 'bar';

  if (chartType === 'donut') {
    return [
      { type: 'text', markdown: 'Here is a mock breakdown as a donut chart:' },
      {
        type: 'chart',
        chartType: 'donut',
        title: 'Traffic by channel',
        categories: ['Organic', 'Direct', 'Referral', 'Social', 'Paid'],
        series: [{ name: 'Share', data: [38, 24, 16, 14, 8] }],
      },
    ];
  }

  return [
    { type: 'text', markdown: `Here's some mock data charted as a ${chartType} chart — swap this for real analytics once a data source is connected:` },
    {
      type: 'chart',
      chartType,
      title: 'Monthly active users',
      categories: MONTHS,
      series: [randomSeries('This year', 4200, 900), randomSeries('Last year', 3400, 700)],
    },
  ];
}
