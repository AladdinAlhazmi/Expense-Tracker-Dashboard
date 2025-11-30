import { Component, Input } from '@angular/core';
import { Expense } from '@core/models';

@Component({
  selector: 'app-recent-transactions',
  templateUrl: './recent-transactions.component.html',
  styleUrls: ['./recent-transactions.component.css']
})
export class RecentTransactionsComponent {
  @Input() transactions: Expense[] = [];

  getCategoryClass(category: string): string {
    const classes: Record<string, string> = {
      'Groceries': 'badge-green',
      'Transport': 'badge-blue',
      'Bills': 'badge-red',
      'Entertainment': 'badge-purple',
      'Shopping': 'badge-yellow',
      'Health': 'badge-green',
      'Food & Dining': 'badge-yellow',
      'Travel': 'badge-blue',
      'Education': 'badge-purple',
      'Other': 'badge-blue'
    };
    return classes[category] || 'badge-blue';
  }
}

