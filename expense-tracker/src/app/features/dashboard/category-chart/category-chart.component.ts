import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { ChartConfiguration, ChartData } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { CategoryBreakdown } from '@core/models';

@Component({
  selector: 'app-category-chart',
  templateUrl: './category-chart.component.html',
  styleUrls: ['./category-chart.component.css']
})
export class CategoryChartComponent implements OnChanges {
  @Input() data: CategoryBreakdown[] = [];
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  public pieChartType = 'doughnut' as const;
  
  public pieChartData: ChartData<'doughnut', number[], string> = {
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: [
        '#22c55e', // green
        '#3b82f6', // blue
        '#ef4444', // red
        '#a855f7', // purple
        '#eab308', // yellow
        '#06b6d4', // cyan
        '#f97316', // orange
        '#ec4899', // pink
        '#6366f1', // indigo
        '#84cc16', // lime
      ],
      borderWidth: 0,
      hoverOffset: 8
    }]
  };

  public pieChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '60%',
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          padding: 16,
          usePointStyle: true,
          pointStyle: 'circle',
          font: {
            family: 'Outfit, system-ui, sans-serif',
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleFont: {
          family: 'Outfit, system-ui, sans-serif',
          size: 14
        },
        bodyFont: {
          family: 'Outfit, system-ui, sans-serif',
          size: 13
        },
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context) => {
            const value = context.parsed;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return ` $${value.toFixed(2)} (${percentage}%)`;
          }
        }
      }
    }
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && this.data.length > 0) {
      this.updateChartData();
    }
  }

  private updateChartData(): void {
    this.pieChartData = {
      ...this.pieChartData,
      labels: this.data.map(d => d.category),
      datasets: [{
        ...this.pieChartData.datasets[0],
        data: this.data.map(d => d.total)
      }]
    };
    
    this.chart?.update();
  }

  get hasData(): boolean {
    return this.data.length > 0;
  }
}

