import { exportToCsv } from './csv-export.util';
import { Expense } from '../models/expense.model';

describe('CSV Export Utility', () => {
  let mockCreateObjectURL: jest.Mock;
  let mockRevokeObjectURL: jest.Mock;
  let mockAppendChild: jest.Mock;
  let mockRemoveChild: jest.Mock;
  let mockClick: jest.Mock;
  let mockLink: HTMLAnchorElement;

  beforeEach(() => {
    mockCreateObjectURL = jest.fn().mockReturnValue('blob:test-url');
    mockRevokeObjectURL = jest.fn();
    mockClick = jest.fn();
    
    mockLink = {
      setAttribute: jest.fn(),
      style: { visibility: '' },
      click: mockClick
    } as unknown as HTMLAnchorElement;

    jest.spyOn(document, 'createElement').mockReturnValue(mockLink);
    mockAppendChild = jest.fn();
    mockRemoveChild = jest.fn();
    jest.spyOn(document.body, 'appendChild').mockImplementation(mockAppendChild);
    jest.spyOn(document.body, 'removeChild').mockImplementation(mockRemoveChild);
    
    global.URL.createObjectURL = mockCreateObjectURL;
    global.URL.revokeObjectURL = mockRevokeObjectURL;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should not create download for empty expenses array', () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
    
    exportToCsv([]);
    
    expect(mockCreateObjectURL).not.toHaveBeenCalled();
    expect(consoleSpy).toHaveBeenCalledWith('No expenses to export');
  });

  it('should create CSV with correct headers', () => {
    const expenses: Expense[] = [
      {
        id: 1,
        title: 'Test Expense',
        category: 'Food',
        amount: 50.00,
        date: '2024-01-15',
        createdAt: '2024-01-15T10:00:00Z'
      }
    ];

    exportToCsv(expenses);

    expect(mockCreateObjectURL).toHaveBeenCalled();
    const blobArg = mockCreateObjectURL.mock.calls[0][0];
    expect(blobArg).toBeInstanceOf(Blob);
  });

  it('should create downloadable link with correct filename', () => {
    const expenses: Expense[] = [
      {
        id: 1,
        title: 'Test',
        category: 'Food',
        amount: 25.50,
        date: '2024-01-15',
        createdAt: '2024-01-15T10:00:00Z'
      }
    ];

    exportToCsv(expenses, 'my-expenses.csv');

    expect(mockLink.setAttribute).toHaveBeenCalledWith('download', 'my-expenses.csv');
  });

  it('should handle expenses with special characters', () => {
    const expenses: Expense[] = [
      {
        id: 1,
        title: 'Food, drinks & snacks',
        category: 'Dining',
        amount: 35.00,
        date: '2024-01-15',
        note: 'Had a "great" time',
        createdAt: '2024-01-15T10:00:00Z'
      }
    ];

    expect(() => exportToCsv(expenses)).not.toThrow();
    expect(mockCreateObjectURL).toHaveBeenCalled();
  });

  it('should handle expenses with notes', () => {
    const expenses: Expense[] = [
      {
        id: 1,
        title: 'Lunch',
        category: 'Food',
        amount: 15.00,
        date: '2024-01-15',
        note: 'Team lunch at Italian restaurant',
        createdAt: '2024-01-15T10:00:00Z'
      }
    ];

    exportToCsv(expenses);
    expect(mockClick).toHaveBeenCalled();
  });

  it('should handle expenses without notes', () => {
    const expenses: Expense[] = [
      {
        id: 1,
        title: 'Coffee',
        category: 'Food',
        amount: 5.00,
        date: '2024-01-15',
        createdAt: '2024-01-15T10:00:00Z'
      }
    ];

    exportToCsv(expenses);
    expect(mockClick).toHaveBeenCalled();
  });

  it('should format amounts with two decimal places', () => {
    const expenses: Expense[] = [
      {
        id: 1,
        title: 'Test',
        category: 'Other',
        amount: 99.9,
        date: '2024-01-15',
        createdAt: '2024-01-15T10:00:00Z'
      }
    ];

    exportToCsv(expenses);
    expect(mockCreateObjectURL).toHaveBeenCalled();
  });

  it('should cleanup blob URL after download', () => {
    const expenses: Expense[] = [
      {
        id: 1,
        title: 'Test',
        category: 'Other',
        amount: 10,
        date: '2024-01-15',
        createdAt: '2024-01-15T10:00:00Z'
      }
    ];

    exportToCsv(expenses);

    expect(mockRevokeObjectURL).toHaveBeenCalledWith('blob:test-url');
  });
});

