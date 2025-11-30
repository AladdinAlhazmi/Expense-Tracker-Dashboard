import { Component, Input } from '@angular/core';
import { ExpenseSummary } from '@core/models';

@Component({
  selector: 'app-summary-cards',
  templateUrl: './summary-cards.component.html',
  styleUrls: ['./summary-cards.component.css']
})
export class SummaryCardsComponent {
  @Input() summary: ExpenseSummary = {
    totalAllTime: 0,
    totalCurrentMonth: 0,
    transactionCount: 0,
    averageExpense: 0
  };

  cards = [
    {
      key: 'totalAllTime' as const,
      label: 'Total Expenses',
      icon: 'wallet',
      color: 'primary',
      format: 'currency'
    },
    {
      key: 'totalCurrentMonth' as const,
      label: 'This Month',
      icon: 'calendar',
      color: 'accent',
      format: 'currency'
    },
    {
      key: 'transactionCount' as const,
      label: 'Transactions',
      icon: 'receipt',
      color: 'blue',
      format: 'number'
    },
    {
      key: 'averageExpense' as const,
      label: 'Average',
      icon: 'chart',
      color: 'purple',
      format: 'currency'
    }
  ];

  getValue(key: keyof ExpenseSummary): number {
    return this.summary[key];
  }
}

