import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Expense } from '@core/models';

@Component({
  selector: 'app-expense-table',
  templateUrl: './expense-table.component.html',
  styleUrls: ['./expense-table.component.css']
})
export class ExpenseTableComponent {
  @Input() expenses: Expense[] = [];
  @Input() sortBy: 'date' | 'amount' | 'title' = 'date';
  @Input() sortDir: 'asc' | 'desc' = 'desc';

  @Output() sortChange = new EventEmitter<'date' | 'amount' | 'title'>();
  @Output() deleteExpense = new EventEmitter<Expense>();

  onSort(field: 'date' | 'amount' | 'title'): void {
    this.sortChange.emit(field);
  }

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

