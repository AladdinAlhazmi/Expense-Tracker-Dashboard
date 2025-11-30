import { Expense } from '../models/expense.model';

export function exportToCsv(expenses: Expense[], filename: string = 'expenses.csv'): void {
  if (expenses.length === 0) {
    console.warn('No expenses to export');
    return;
  }

  const headers = ['ID', 'Title', 'Category', 'Amount', 'Date', 'Note'];
  
  const rows = expenses.map(expense => [
    expense.id.toString(),
    escapeCsvValue(expense.title),
    escapeCsvValue(expense.category),
    expense.amount.toFixed(2),
    expense.date,
    escapeCsvValue(expense.note || '')
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  downloadCsv(csvContent, filename);
}

function escapeCsvValue(value: string): string {
  // If the value contains comma, newline, or quote, wrap it in quotes
  if (value.includes(',') || value.includes('\n') || value.includes('"')) {
    // Escape existing quotes by doubling them
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function downloadCsv(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up the URL object
  URL.revokeObjectURL(url);
}

