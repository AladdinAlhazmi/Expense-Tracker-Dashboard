import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import {
  Expense,
  ExpenseSummary,
  CategoryBreakdown,
  MonthlyTrend
} from '../models/expense.model';
import {
  startOfMonth,
  endOfMonth,
  format,
  parseISO,
  subMonths,
  isWithinInterval,
  isSameMonth
} from 'date-fns';

const STORAGE_KEY = 'expenses_v1';

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {
  private expensesSubject = new BehaviorSubject<Expense[]>([]);
  public expenses$ = this.expensesSubject.asObservable();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const expenses = JSON.parse(stored) as Expense[];
        if (Array.isArray(expenses)) {
          this.expensesSubject.next(expenses);
        }
      } else {
        // Initialize with mock data on first load (empty LocalStorage)
        this.initializeMockData();
      }
    } catch (error) {
      console.error('Error loading expenses from storage:', error);
      this.expensesSubject.next([]);
    }
  }

  private initializeMockData(): void {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
    
    // Generate dates for the current month and previous month
    const mockExpenses: Expense[] = [
      {
        id: 1,
        title: 'Groceries',
        category: 'Groceries',
        amount: 45.20,
        date: `${currentYear}-${currentMonth}-10`,
        createdAt: `${currentYear}-${currentMonth}-10T08:30:00Z`
      },
      {
        id: 2,
        title: 'Taxi',
        category: 'Transport',
        amount: 12.50,
        date: `${currentYear}-${currentMonth}-11`,
        createdAt: `${currentYear}-${currentMonth}-11T09:15:00Z`
      },
      {
        id: 3,
        title: 'Restaurant Dinner',
        category: 'Food & Dining',
        amount: 85.00,
        date: `${currentYear}-${currentMonth}-12`,
        note: 'Team dinner celebration',
        createdAt: `${currentYear}-${currentMonth}-12T19:30:00Z`
      },
      {
        id: 4,
        title: 'Electricity Bill',
        category: 'Bills',
        amount: 120.50,
        date: `${currentYear}-${currentMonth}-05`,
        createdAt: `${currentYear}-${currentMonth}-05T10:00:00Z`
      },
      {
        id: 5,
        title: 'Movie Tickets',
        category: 'Entertainment',
        amount: 35.00,
        date: `${currentYear}-${currentMonth}-15`,
        createdAt: `${currentYear}-${currentMonth}-15T20:00:00Z`
      },
      {
        id: 6,
        title: 'Bus Pass',
        category: 'Transport',
        amount: 50.00,
        date: `${currentYear}-${currentMonth}-01`,
        createdAt: `${currentYear}-${currentMonth}-01T07:00:00Z`
      },
      {
        id: 7,
        title: 'Pharmacy',
        category: 'Health',
        amount: 28.75,
        date: `${currentYear}-${currentMonth}-08`,
        createdAt: `${currentYear}-${currentMonth}-08T14:20:00Z`
      },
      {
        id: 8,
        title: 'Coffee Shop',
        category: 'Food & Dining',
        amount: 15.50,
        date: `${currentYear}-${currentMonth}-20`,
        createdAt: `${currentYear}-${currentMonth}-20T09:45:00Z`
      }
    ];

    this.expensesSubject.next(mockExpenses);
    this.saveToStorage();
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.expensesSubject.value));
    } catch (error) {
      console.error('Error saving expenses to storage:', error);
    }
  }

  private generateId(): number {
    const expenses = this.expensesSubject.value;
    if (expenses.length === 0) return 1;
    const maxId = Math.max(...expenses.map(e => e.id));
    return maxId + 1;
  }

  getAll(): Expense[] {
    return this.expensesSubject.value;
  }

  getById(id: number): Expense | undefined {
    return this.expensesSubject.value.find(e => e.id === id);
  }

  add(expense: Omit<Expense, 'id' | 'createdAt'>): Expense {
    const newExpense: Expense = {
      ...expense,
      id: this.generateId(),
      createdAt: new Date().toISOString()
    };

    const updated = [...this.expensesSubject.value, newExpense];
    this.expensesSubject.next(updated);
    this.saveToStorage();
    return newExpense;
  }

  update(id: number, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>): Expense | null {
    const expenses = this.expensesSubject.value;
    const index = expenses.findIndex(e => e.id === id);
    
    if (index === -1) return null;

    const updatedExpense = { ...expenses[index], ...updates };
    const updated = [...expenses];
    updated[index] = updatedExpense;
    
    this.expensesSubject.next(updated);
    this.saveToStorage();
    return updatedExpense;
  }

  delete(id: number): boolean {
    const expenses = this.expensesSubject.value;
    const filtered = expenses.filter(e => e.id !== id);
    
    if (filtered.length === expenses.length) return false;

    this.expensesSubject.next(filtered);
    this.saveToStorage();
    return true;
  }

  // Analytics methods
  getSummary(): Observable<ExpenseSummary> {
    return this.expenses$.pipe(
      map(expenses => {
        const now = new Date();
        const monthStart = startOfMonth(now);
        const monthEnd = endOfMonth(now);

        const currentMonthExpenses = expenses.filter(e => {
          const date = parseISO(e.date);
          return isWithinInterval(date, { start: monthStart, end: monthEnd });
        });

        const totalAllTime = expenses.reduce((sum, e) => sum + e.amount, 0);
        const totalCurrentMonth = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
        const transactionCount = expenses.length;
        const averageExpense = transactionCount > 0 ? totalAllTime / transactionCount : 0;

        return {
          totalAllTime,
          totalCurrentMonth,
          transactionCount,
          averageExpense
        };
      })
    );
  }

  getCategoryBreakdown(): Observable<CategoryBreakdown[]> {
    return this.expenses$.pipe(
      map(expenses => {
        const categoryMap = new Map<string, { total: number; count: number }>();
        const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);

        expenses.forEach(expense => {
          const existing = categoryMap.get(expense.category) || { total: 0, count: 0 };
          categoryMap.set(expense.category, {
            total: existing.total + expense.amount,
            count: existing.count + 1
          });
        });

        return Array.from(categoryMap.entries())
          .map(([category, data]) => ({
            category,
            total: data.total,
            count: data.count,
            percentage: totalAmount > 0 ? (data.total / totalAmount) * 100 : 0
          }))
          .sort((a, b) => b.total - a.total);
      })
    );
  }

  getMonthlyTrend(months: number = 6): Observable<MonthlyTrend[]> {
    return this.expenses$.pipe(
      map(expenses => {
        const now = new Date();
        const trends: MonthlyTrend[] = [];

        for (let i = months - 1; i >= 0; i--) {
          const monthDate = subMonths(now, i);
          const monthStr = format(monthDate, 'yyyy-MM');
          const label = format(monthDate, 'MMM yyyy');

          const total = expenses
            .filter(e => isSameMonth(parseISO(e.date), monthDate))
            .reduce((sum, e) => sum + e.amount, 0);

          trends.push({ month: monthStr, label, total });
        }

        return trends;
      })
    );
  }

  getRecentTransactions(count: number = 5): Observable<Expense[]> {
    return this.expenses$.pipe(
      map(expenses => {
        return [...expenses]
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, count);
      })
    );
  }

  // Filter and sort helpers
  filterAndSort(
    searchKeyword: string,
    category: string | null,
    dateFrom: string | null,
    dateTo: string | null,
    sortBy: 'date' | 'amount' | 'title',
    sortDir: 'asc' | 'desc'
  ): Observable<Expense[]> {
    return this.expenses$.pipe(
      map(expenses => {
        let filtered = [...expenses];

        // Search filter
        if (searchKeyword.trim()) {
          const keyword = searchKeyword.toLowerCase().trim();
          filtered = filtered.filter(e =>
            e.title.toLowerCase().includes(keyword) ||
            e.category.toLowerCase().includes(keyword) ||
            (e.note && e.note.toLowerCase().includes(keyword))
          );
        }

        // Category filter
        if (category) {
          filtered = filtered.filter(e => e.category === category);
        }

        // Date range filter
        if (dateFrom) {
          filtered = filtered.filter(e => e.date >= dateFrom);
        }
        if (dateTo) {
          filtered = filtered.filter(e => e.date <= dateTo);
        }

        // Sort
        filtered.sort((a, b) => {
          let comparison = 0;
          switch (sortBy) {
            case 'date':
              comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
              break;
            case 'amount':
              comparison = a.amount - b.amount;
              break;
            case 'title':
              comparison = a.title.localeCompare(b.title);
              break;
          }
          return sortDir === 'asc' ? comparison : -comparison;
        });

        return filtered;
      })
    );
  }
}

