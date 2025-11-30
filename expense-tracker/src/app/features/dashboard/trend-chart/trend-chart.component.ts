import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { ChartConfiguration, ChartData } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { MonthlyTrend } from '@core/models';

@Component({
  selector: 'app-trend-chart',
  templateUrl: './trend-chart.component.html',
  styleUrls: ['./trend-chart.component.css']
})
export class TrendChartComponent implements OnChanges {
  @Input() data: MonthlyTrend[] = [];
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  public barChartType = 'bar' as const;
  
  public barChartData: ChartData<'bar', number[], string> = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Monthly Spending',
      backgroundColor: 'rgba(34, 197, 94, 0.8)',
      hoverBackgroundColor: 'rgba(34, 197, 94, 1)',
      borderRadius: 8,
      borderSkipped: false,
    }]
  };

  public barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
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
            const value = context.parsed.y ?? 0;
            return ` $${value.toFixed(2)}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          font: {
            family: 'Outfit, system-ui, sans-serif',
            size: 12
          }
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(148, 163, 184, 0.1)'
        },
        ticks: {
          font: {
            family: 'Outfit, system-ui, sans-serif',
            size: 12
          },
          callback: (value) => `$${value}`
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
    this.barChartData = {
      ...this.barChartData,
      labels: this.data.map(d => d.label),
      datasets: [{
        ...this.barChartData.datasets[0],
        data: this.data.map(d => d.total)
      }]
    };
    
    this.chart?.update();
  }

  get hasData(): boolean {
    return this.data.some(d => d.total > 0);
  }
}

