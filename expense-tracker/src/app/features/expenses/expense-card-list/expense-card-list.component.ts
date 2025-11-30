import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Expense } from '@core/models';

@Component({
  selector: 'app-expense-card-list',
  templateUrl: './expense-card-list.component.html',
  styleUrls: ['./expense-card-list.component.css']
})
export class ExpenseCardListComponent {
  @Input() expenses: Expense[] = [];
  @Output() deleteExpense = new EventEmitter<Expense>();

  onDelete(expense: Expense): void {
    this.deleteExpense.emit(expense);
  }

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

