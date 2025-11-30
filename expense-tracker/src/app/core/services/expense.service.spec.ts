import { TestBed } from '@angular/core/testing';
import { ExpenseService } from './expense.service';
import { Expense } from '../models/expense.model';

describe('ExpenseService', () => {
  let service: ExpenseService;

  beforeEach(() => {
    // Clear localStorage mock before each test
    localStorage.clear();
    jest.clearAllMocks();

    TestBed.configureTestingModule({
      providers: [ExpenseService]
    });
    
    service = TestBed.inject(ExpenseService);
  });

  describe('initialization', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should initialize with empty array when no stored data', () => {
      expect(service.getAll()).toEqual([]);
    });
  });

  describe('CRUD operations', () => {
    it('should add a new expense', () => {
      const expenseData = {
        title: 'Groceries',
        category: 'Food',
        amount: 100,
        date: '2024-01-15'
      };

      const newExpense = service.add(expenseData);

      expect(newExpense.id).toBeDefined();
      expect(newExpense.title).toBe('Groceries');
      expect(newExpense.amount).toBe(100);
      expect(newExpense.createdAt).toBeDefined();
      expect(service.getAll().length).toBe(1);
    });

    it('should generate incremental IDs', () => {
      service.add({ title: 'First', category: 'Food', amount: 10, date: '2024-01-15' });
      service.add({ title: 'Second', category: 'Food', amount: 20, date: '2024-01-15' });
      
      const expenses = service.getAll();
      expect(expenses[0].id).toBe(1);
      expect(expenses[1].id).toBe(2);
    });

    it('should get expense by ID', () => {
      const added = service.add({ title: 'Test', category: 'Food', amount: 50, date: '2024-01-15' });
      
      const found = service.getById(added.id);
      expect(found).toBeDefined();
      expect(found?.title).toBe('Test');
    });

    it('should return undefined for non-existent ID', () => {
      const found = service.getById(999);
      expect(found).toBeUndefined();
    });

    it('should update an expense', () => {
      const added = service.add({ title: 'Original', category: 'Food', amount: 50, date: '2024-01-15' });
      
      const updated = service.update(added.id, { title: 'Updated', amount: 75 });
      
      expect(updated).toBeDefined();
      expect(updated?.title).toBe('Updated');
      expect(updated?.amount).toBe(75);
      expect(updated?.category).toBe('Food');
    });

    it('should return null when updating non-existent expense', () => {
      const result = service.update(999, { title: 'Updated' });
      expect(result).toBeNull();
    });

    it('should delete an expense', () => {
      const added = service.add({ title: 'To Delete', category: 'Food', amount: 50, date: '2024-01-15' });
      
      const result = service.delete(added.id);
      
      expect(result).toBe(true);
      expect(service.getAll().length).toBe(0);
    });

    it('should return false when deleting non-existent expense', () => {
      const result = service.delete(999);
      expect(result).toBe(false);
    });

    it('should persist changes to localStorage', () => {
      service.add({ title: 'Persisted', category: 'Food', amount: 50, date: '2024-01-15' });
      
      expect(localStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('filtering and sorting', () => {
    beforeEach(() => {
      service.add({ title: 'Groceries', category: 'Food', amount: 100, date: '2024-01-15' });
      service.add({ title: 'Bus Ticket', category: 'Transport', amount: 5, date: '2024-01-20' });
      service.add({ title: 'Restaurant', category: 'Food', amount: 50, date: '2024-02-01' });
    });

    it('should filter by search keyword', (done) => {
      service.filterAndSort('Grocer', null, null, null, 'date', 'desc')
        .subscribe(filtered => {
          expect(filtered.length).toBe(1);
          expect(filtered[0].title).toBe('Groceries');
          done();
        });
    });

    it('should filter by category', (done) => {
      service.filterAndSort('', 'Food', null, null, 'date', 'desc')
        .subscribe(filtered => {
          expect(filtered.length).toBe(2);
          expect(filtered.every(e => e.category === 'Food')).toBe(true);
          done();
        });
    });

    it('should filter by date range', (done) => {
      service.filterAndSort('', null, '2024-01-01', '2024-01-31', 'date', 'desc')
        .subscribe(filtered => {
          expect(filtered.length).toBe(2);
          done();
        });
    });

    it('should sort by amount ascending', (done) => {
      service.filterAndSort('', null, null, null, 'amount', 'asc')
        .subscribe(filtered => {
          expect(filtered[0].amount).toBe(5);
          expect(filtered[2].amount).toBe(100);
          done();
        });
    });

    it('should sort by title', (done) => {
      service.filterAndSort('', null, null, null, 'title', 'asc')
        .subscribe(filtered => {
          expect(filtered[0].title).toBe('Bus Ticket');
          expect(filtered[2].title).toBe('Restaurant');
          done();
        });
    });
  });

  describe('analytics methods', () => {
    beforeEach(() => {
      const now = new Date();
      const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-15`;
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 15).toISOString().split('T')[0];
      
      service.add({ title: 'This Month 1', category: 'Food', amount: 100, date: thisMonth });
      service.add({ title: 'This Month 2', category: 'Transport', amount: 50, date: thisMonth });
      service.add({ title: 'Last Month', category: 'Food', amount: 75, date: lastMonth });
    });

    it('should calculate summary correctly', (done) => {
      service.getSummary().subscribe(summary => {
        expect(summary.totalAllTime).toBe(225);
        expect(summary.totalCurrentMonth).toBe(150);
        expect(summary.transactionCount).toBe(3);
        expect(summary.averageExpense).toBe(75);
        done();
      });
    });

    it('should get category breakdown', (done) => {
      service.getCategoryBreakdown().subscribe(breakdown => {
        expect(breakdown.length).toBe(2);
        
        const foodCategory = breakdown.find(b => b.category === 'Food');
        expect(foodCategory?.total).toBe(175);
        expect(foodCategory?.count).toBe(2);
        done();
      });
    });

    it('should get recent transactions', (done) => {
      service.getRecentTransactions(2).subscribe(recent => {
        expect(recent.length).toBe(2);
        done();
      });
    });
  });
});
