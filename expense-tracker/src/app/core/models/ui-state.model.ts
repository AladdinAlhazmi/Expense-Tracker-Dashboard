export interface UIState {
  searchKeyword: string;
  selectedCategory: string | null;
  dateFrom: string | null;
  dateTo: string | null;
  sortBy: SortField;
  sortDir: SortDirection;
  pagination: PaginationState;
}

export type SortField = 'date' | 'amount' | 'title';
export type SortDirection = 'asc' | 'desc';

export interface PaginationState {
  page: number;
  pageSize: number;
}

export const DEFAULT_UI_STATE: UIState = {
  searchKeyword: '',
  selectedCategory: null,
  dateFrom: null,
  dateTo: null,
  sortBy: 'date',
  sortDir: 'desc',
  pagination: {
    page: 1,
    pageSize: 10
  }
};

export const PAGE_SIZE_OPTIONS = [10, 25, 50] as const;

export interface ThemeState {
  darkMode: boolean;
}

export const DEFAULT_THEME_STATE: ThemeState = {
  darkMode: false
};

