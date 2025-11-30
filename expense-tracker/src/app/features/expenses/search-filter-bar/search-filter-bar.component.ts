import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { EXPENSE_CATEGORIES } from '@core/models';

@Component({
  selector: 'app-search-filter-bar',
  templateUrl: './search-filter-bar.component.html',
  styleUrls: ['./search-filter-bar.component.css']
})
export class SearchFilterBarComponent implements OnInit, OnDestroy {
  @Input() searchKeyword = '';
  @Input() selectedCategory: string | null = null;
  @Input() dateFrom: string | null = null;
  @Input() dateTo: string | null = null;
  @Input() hasActiveFilters = false;

  @Output() searchChange = new EventEmitter<string>();
  @Output() categoryChange = new EventEmitter<string | null>();
  @Output() dateRangeChange = new EventEmitter<{ from: string | null; to: string | null }>();
  @Output() clearFilters = new EventEmitter<void>();
  @Output() exportCsv = new EventEmitter<void>();

  categories = EXPENSE_CATEGORIES;
  showFilters = false;
  
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(value => {
      this.searchChange.emit(value);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchSubject.next(value);
  }

  onCategorySelect(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.categoryChange.emit(value || null);
  }

  onDateFromChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.dateRangeChange.emit({ from: value || null, to: this.dateTo });
  }

  onDateToChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.dateRangeChange.emit({ from: this.dateFrom, to: value || null });
  }

  onClearFilters(): void {
    this.clearFilters.emit();
  }

  onExportCsv(): void {
    this.exportCsv.emit();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }
}

