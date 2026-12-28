import { Component, computed, inject, input } from '@angular/core';
import { ApexOptions, NgApexchartsModule } from 'ng-apexcharts';
import { ChartBlock } from '../../../core/models/message.model';
import { SettingsStore } from '../../../core/stores/settings.store';
import { IconComponent } from '../../shared/icon/icon.component';
import { Icons } from '../../shared/icon/icons';

const PALETTE = ['#7c5cff', '#22d3ee', '#f97316', '#22c55e', '#ec4899', '#f43f5e'];

@Component({
  selector: 'app-chart-block',
  standalone: true,
  imports: [NgApexchartsModule, IconComponent],
  template: `
    <div class="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4 my-2">
      @if (title()) {
        <div class="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-2">
          <app-icon [icon]="Icons.barChart3" [size]="13" />
          {{ title() }}
        </div>
      }
      <apx-chart
        [series]="options().series"
        [chart]="options().chart"
        [xaxis]="options().xaxis"
        [stroke]="options().stroke"
        [fill]="options().fill"
        [colors]="options().colors"
        [dataLabels]="options().dataLabels"
        [legend]="options().legend"
        [grid]="options().grid"
        [labels]="options().labels"
        [tooltip]="options().tooltip"
        [plotOptions]="options().plotOptions"
      />
    </div>
  `,
})
export class ChartBlockComponent {
  readonly title = input<string | undefined>(undefined);
  readonly chartType = input.required<ChartBlock['chartType']>();
  readonly categories = input<string[] | undefined>(undefined);
  readonly series = input.required<ChartBlock['series']>();

  protected readonly Icons = Icons;
  private readonly settings = inject(SettingsStore);

  readonly options = computed<ApexOptions>(() => {
    const isDark = this.settings.resolvedTheme() === 'dark';
    const textColor = isDark ? '#9a9aa8' : '#65656f';
    const type = this.chartType();
    const isCircular = type === 'pie' || type === 'donut';

    const base: ApexOptions = {
      chart: { type, height: 300, toolbar: { show: false }, foreColor: textColor, background: 'transparent' },
      colors: PALETTE,
      tooltip: { theme: isDark ? 'dark' : 'light' },
      legend: { labels: { colors: textColor } },
      grid: { borderColor: isDark ? '#26262f' : '#e3e3ec', strokeDashArray: 3 },
      dataLabels: { enabled: isCircular },
      stroke: isCircular ? { width: 0 } : { curve: 'smooth', width: type === 'line' ? 3 : 0 },
      fill: isCircular
        ? { opacity: 1 }
        : { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: type === 'bar' ? 0.9 : 0.45, opacityTo: 0.08 } },
      plotOptions: { bar: { borderRadius: 6, columnWidth: '55%' } },
    };

    if (isCircular) {
      return {
        ...base,
        series: this.series()[0]?.data ?? [],
        labels: this.categories() ?? [],
      };
    }

    return {
      ...base,
      series: this.series(),
      xaxis: { categories: this.categories() ?? [], axisBorder: { show: false }, axisTicks: { show: false } },
    };
  });
}
