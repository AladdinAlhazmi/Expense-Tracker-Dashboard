import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import {
  UIState,
  DEFAULT_UI_STATE,
  ThemeState,
  DEFAULT_THEME_STATE,
  SortField,
  SortDirection,
  PaginationState
} from '../models/ui-state.model';

const UI_STATE_KEY = 'expenses_ui_state_v1';
const THEME_KEY = 'expenses_theme_v1';

@Injectable({
  providedIn: 'root'
})
export class UiStateService {
  private uiStateSubject = new BehaviorSubject<UIState>(DEFAULT_UI_STATE);
  private themeSubject = new BehaviorSubject<ThemeState>(DEFAULT_THEME_STATE);

  public uiState$ = this.uiStateSubject.asObservable();
  public theme$ = this.themeSubject.asObservable();

  constructor() {
    this.loadFromStorage();
    this.applyTheme();
  }

  private loadFromStorage(): void {
    try {
      // Load UI state
      const storedUiState = localStorage.getItem(UI_STATE_KEY);
      if (storedUiState) {
        const parsed = JSON.parse(storedUiState) as Partial<UIState>;
        this.uiStateSubject.next({ ...DEFAULT_UI_STATE, ...parsed });
      }

      // Load theme
      const storedTheme = localStorage.getItem(THEME_KEY);
      if (storedTheme) {
        const parsed = JSON.parse(storedTheme) as Partial<ThemeState>;
        this.themeSubject.next({ ...DEFAULT_THEME_STATE, ...parsed });
      } else {
        // Check system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.themeSubject.next({ darkMode: prefersDark });
      }
    } catch (error) {
      console.error('Error loading state from storage:', error);
    }
  }

  private saveUiStateToStorage(): void {
    try {
      localStorage.setItem(UI_STATE_KEY, JSON.stringify(this.uiStateSubject.value));
    } catch (error) {
      console.error('Error saving UI state to storage:', error);
    }
  }

  private saveThemeToStorage(): void {
    try {
      localStorage.setItem(THEME_KEY, JSON.stringify(this.themeSubject.value));
    } catch (error) {
      console.error('Error saving theme to storage:', error);
    }
  }

  private applyTheme(): void {
    const isDark = this.themeSubject.value.darkMode;
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  // Getters
  getUiState(): UIState {
    return this.uiStateSubject.value;
  }

  getTheme(): ThemeState {
    return this.themeSubject.value;
  }

  // UI State updates
  updateSearch(keyword: string): void {
    const current = this.uiStateSubject.value;
    this.uiStateSubject.next({
      ...current,
      searchKeyword: keyword,
      pagination: { ...current.pagination, page: 1 } // Reset to first page
    });
    this.saveUiStateToStorage();
  }

  updateCategoryFilter(category: string | null): void {
    const current = this.uiStateSubject.value;
    this.uiStateSubject.next({
      ...current,
      selectedCategory: category,
      pagination: { ...current.pagination, page: 1 }
    });
    this.saveUiStateToStorage();
  }

  updateDateRange(dateFrom: string | null, dateTo: string | null): void {
    const current = this.uiStateSubject.value;
    this.uiStateSubject.next({
      ...current,
      dateFrom,
      dateTo,
      pagination: { ...current.pagination, page: 1 }
    });
    this.saveUiStateToStorage();
  }

  updateSort(sortBy: SortField, sortDir: SortDirection): void {
    const current = this.uiStateSubject.value;
    this.uiStateSubject.next({
      ...current,
      sortBy,
      sortDir
    });
    this.saveUiStateToStorage();
  }

  toggleSortDirection(): void {
    const current = this.uiStateSubject.value;
    this.uiStateSubject.next({
      ...current,
      sortDir: current.sortDir === 'asc' ? 'desc' : 'asc'
    });
    this.saveUiStateToStorage();
  }

  updatePagination(pagination: Partial<PaginationState>): void {
    const current = this.uiStateSubject.value;
    this.uiStateSubject.next({
      ...current,
      pagination: { ...current.pagination, ...pagination }
    });
    this.saveUiStateToStorage();
  }

  setPage(page: number): void {
    this.updatePagination({ page });
  }

  setPageSize(pageSize: number): void {
    this.updatePagination({ pageSize, page: 1 }); // Reset to first page
  }

  clearFilters(): void {
    this.uiStateSubject.next({
      ...DEFAULT_UI_STATE,
      pagination: this.uiStateSubject.value.pagination // Preserve page size
    });
    this.saveUiStateToStorage();
  }

  // Theme updates
  toggleDarkMode(): void {
    const current = this.themeSubject.value;
    this.themeSubject.next({ darkMode: !current.darkMode });
    this.applyTheme();
    this.saveThemeToStorage();
  }

  setDarkMode(enabled: boolean): void {
    this.themeSubject.next({ darkMode: enabled });
    this.applyTheme();
    this.saveThemeToStorage();
  }
}

