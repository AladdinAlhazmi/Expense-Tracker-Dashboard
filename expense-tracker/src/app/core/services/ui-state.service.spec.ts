import { TestBed } from '@angular/core/testing';
import { UiStateService } from './ui-state.service';
import { DEFAULT_UI_STATE } from '../models/ui-state.model';

describe('UiStateService', () => {
  let service: UiStateService;

  beforeEach(() => {
    // Clear localStorage mock before each test
    localStorage.clear();
    jest.clearAllMocks();
    document.documentElement.classList.remove('dark');

    TestBed.configureTestingModule({
      providers: [UiStateService]
    });
    
    service = TestBed.inject(UiStateService);
  });

  describe('initialization', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should initialize with default UI state', () => {
      const state = service.getUiState();
      expect(state.searchKeyword).toBe('');
      expect(state.selectedCategory).toBeNull();
      expect(state.sortBy).toBe('date');
      expect(state.sortDir).toBe('desc');
      expect(state.pagination.page).toBe(1);
      expect(state.pagination.pageSize).toBe(10);
    });
  });

  describe('search updates', () => {
    it('should update search keyword', () => {
      service.updateSearch('groceries');
      
      const state = service.getUiState();
      expect(state.searchKeyword).toBe('groceries');
    });

    it('should reset to first page when searching', () => {
      service.updatePagination({ page: 5 });
      service.updateSearch('test');
      
      const state = service.getUiState();
      expect(state.pagination.page).toBe(1);
    });

    it('should persist search to localStorage', () => {
      service.updateSearch('persisted');
      
      expect(localStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('filter updates', () => {
    it('should update category filter', () => {
      service.updateCategoryFilter('Food');
      
      const state = service.getUiState();
      expect(state.selectedCategory).toBe('Food');
    });

    it('should clear category filter', () => {
      service.updateCategoryFilter('Food');
      service.updateCategoryFilter(null);
      
      const state = service.getUiState();
      expect(state.selectedCategory).toBeNull();
    });

    it('should update date range', () => {
      service.updateDateRange('2024-01-01', '2024-01-31');
      
      const state = service.getUiState();
      expect(state.dateFrom).toBe('2024-01-01');
      expect(state.dateTo).toBe('2024-01-31');
    });

    it('should clear all filters', () => {
      service.updateSearch('test');
      service.updateCategoryFilter('Food');
      service.updateDateRange('2024-01-01', '2024-01-31');
      
      service.clearFilters();
      
      const state = service.getUiState();
      expect(state.searchKeyword).toBe('');
      expect(state.selectedCategory).toBeNull();
      expect(state.dateFrom).toBeNull();
      expect(state.dateTo).toBeNull();
    });
  });

  describe('sort updates', () => {
    it('should update sort field and direction', () => {
      service.updateSort('amount', 'asc');
      
      const state = service.getUiState();
      expect(state.sortBy).toBe('amount');
      expect(state.sortDir).toBe('asc');
    });

    it('should toggle sort direction', () => {
      service.updateSort('date', 'desc');
      service.toggleSortDirection();
      
      const state = service.getUiState();
      expect(state.sortDir).toBe('asc');
    });
  });

  describe('pagination updates', () => {
    it('should update page number', () => {
      service.setPage(3);
      
      const state = service.getUiState();
      expect(state.pagination.page).toBe(3);
    });

    it('should update page size and reset to first page', () => {
      service.setPage(5);
      service.setPageSize(25);
      
      const state = service.getUiState();
      expect(state.pagination.pageSize).toBe(25);
      expect(state.pagination.page).toBe(1);
    });
  });

  describe('theme', () => {
    it('should initialize with light theme by default', () => {
      const theme = service.getTheme();
      expect(theme.darkMode).toBe(false);
    });

    it('should toggle dark mode', () => {
      service.toggleDarkMode();
      
      const theme = service.getTheme();
      expect(theme.darkMode).toBe(true);
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('should set dark mode directly', () => {
      service.setDarkMode(true);
      expect(service.getTheme().darkMode).toBe(true);
      
      service.setDarkMode(false);
      expect(service.getTheme().darkMode).toBe(false);
    });

    it('should persist theme to localStorage', () => {
      service.toggleDarkMode();
      
      expect(localStorage.setItem).toHaveBeenCalled();
    });
  });
});
