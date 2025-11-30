import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil, combineLatest, debounceTime, distinctUntilChanged } from 'rxjs';
import { ExpenseService, UiStateService } from '@core/services';
import { Expense, UIState } from '@core/models';
import { exportToCsv } from '@core/utils';

@Component({
  selector: 'app-expenses-list',
  templateUrl: './expenses-list.component.html',
  styleUrls: ['./expenses-list.component.css']
})
export class ExpensesListComponent implements OnInit, OnDestroy {
  expenses: Expense[] = [];
  paginatedExpenses: Expense[] = [];
  totalCount = 0;
  totalPages = 0;
  uiState!: UIState;
  isLoading = true;
  
  deleteDialogOpen = false;
  expenseToDelete: Expense | null = null;
  
  private destroy$ = new Subject<void>();

  constructor(
    private expenseService: ExpenseService,
    private uiStateService: UiStateService
  ) {}

  ngOnInit(): void {
    combineLatest([
      this.expenseService.expenses$,
      this.uiStateService.uiState$
    ])
    .pipe(
      takeUntil(this.destroy$),
      debounceTime(50)
    )
    .subscribe(([, uiState]) => {
      this.uiState = uiState;
      this.loadFilteredExpenses();
      this.isLoading = false;
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadFilteredExpenses(): void {
    this.expenseService.filterAndSort(
      this.uiState.searchKeyword,
      this.uiState.selectedCategory,
      this.uiState.dateFrom,
      this.uiState.dateTo,
      this.uiState.sortBy,
      this.uiState.sortDir
    )
    .pipe(takeUntil(this.destroy$))
    .subscribe(filtered => {
      this.expenses = filtered;
      this.totalCount = filtered.length;
      this.totalPages = Math.ceil(this.totalCount / this.uiState.pagination.pageSize);
      this.paginateExpenses();
    });
  }

  private paginateExpenses(): void {
    const { page, pageSize } = this.uiState.pagination;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    this.paginatedExpenses = this.expenses.slice(start, end);
  }

  // Search and filter handlers
  onSearchChange(keyword: string): void {
    this.uiStateService.updateSearch(keyword);
  }

  onCategoryChange(category: string | null): void {
    this.uiStateService.updateCategoryFilter(category);
  }

  onDateRangeChange(dateFrom: string | null, dateTo: string | null): void {
    this.uiStateService.updateDateRange(dateFrom, dateTo);
  }

  onSortChange(sortBy: 'date' | 'amount' | 'title'): void {
    if (this.uiState.sortBy === sortBy) {
      this.uiStateService.toggleSortDirection();
    } else {
      this.uiStateService.updateSort(sortBy, 'desc');
    }
  }

  onClearFilters(): void {
    this.uiStateService.clearFilters();
  }

  // Pagination handlers
  onPageChange(page: number): void {
    this.uiStateService.setPage(page);
  }

  onPageSizeChange(pageSize: number): void {
    this.uiStateService.setPageSize(pageSize);
  }

  // Delete handlers
  openDeleteDialog(expense: Expense): void {
    this.expenseToDelete = expense;
    this.deleteDialogOpen = true;
  }

  closeDeleteDialog(): void {
    this.deleteDialogOpen = false;
    this.expenseToDelete = null;
  }

  confirmDelete(): void {
    if (this.expenseToDelete) {
      this.expenseService.delete(this.expenseToDelete.id);
    }
    this.closeDeleteDialog();
  }

  // Export handler
  onExportCsv(): void {
    const filename = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
    exportToCsv(this.expenses, filename);
  }

  // Check if any filters are active
  hasActiveFilters(): boolean {
    return !!(
      this.uiState.searchKeyword ||
      this.uiState.selectedCategory ||
      this.uiState.dateFrom ||
      this.uiState.dateTo
    );
  }
}

