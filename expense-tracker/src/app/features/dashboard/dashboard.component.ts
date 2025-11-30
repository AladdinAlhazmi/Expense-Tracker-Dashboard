import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ExpenseService } from '@core/services';
import { ExpenseSummary, CategoryBreakdown, MonthlyTrend, Expense } from '@core/models';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  summary: ExpenseSummary = {
    totalAllTime: 0,
    totalCurrentMonth: 0,
    transactionCount: 0,
    averageExpense: 0
  };
  
  categoryBreakdown: CategoryBreakdown[] = [];
  monthlyTrend: MonthlyTrend[] = [];
  recentTransactions: Expense[] = [];
  
  private destroy$ = new Subject<void>();

  constructor(private expenseService: ExpenseService) {}

  ngOnInit(): void {
    // Load summary data
    this.expenseService.getSummary()
      .pipe(takeUntil(this.destroy$))
      .subscribe(summary => this.summary = summary);

    // Load category breakdown
    this.expenseService.getCategoryBreakdown()
      .pipe(takeUntil(this.destroy$))
      .subscribe(breakdown => this.categoryBreakdown = breakdown);

    // Load monthly trend
    this.expenseService.getMonthlyTrend(6)
      .pipe(takeUntil(this.destroy$))
      .subscribe(trend => this.monthlyTrend = trend);

    // Load recent transactions
    this.expenseService.getRecentTransactions(5)
      .pipe(takeUntil(this.destroy$))
      .subscribe(transactions => this.recentTransactions = transactions);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

