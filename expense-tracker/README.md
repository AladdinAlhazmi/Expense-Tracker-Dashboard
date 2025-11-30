# Expense Tracker Dashboard

A modern, single-page Angular 17+ application for tracking and analyzing personal expenses. Features beautiful UI with Tailwind CSS, interactive charts, and complete offline functionality with LocalStorage persistence.

![Angular](https://img.shields.io/badge/Angular-17+-DD0031?style=flat&logo=angular)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=flat&logo=tailwind-css)
![Chart.js](https://img.shields.io/badge/Chart.js-4.x-FF6384?style=flat&logo=chart.js)
![Jest](https://img.shields.io/badge/Jest-29.x-C21325?style=flat&logo=jest)

## Features

### Core Functionality
- **Expense Management**: Add, edit, and delete expenses with title, category, amount, date, and optional notes
- **Search & Filter**: Debounced search (300ms), category filtering, and date range selection
- **Sorting**: Sort expenses by date, amount, or title (ascending/descending)
- **Pagination**: Client-side pagination with configurable page sizes (10, 25, 50)
- **CSV Export**: Export filtered expenses to CSV file

### Dashboard Analytics
- **Summary Cards**: Total expenses (all-time & current month), transaction count, average expense
- **Category Breakdown**: Doughnut chart showing spending distribution by category
- **Monthly Trend**: Bar chart displaying spending trends over the last 6 months
- **Recent Transactions**: Quick view of the latest 5 expenses

### User Experience
- **Responsive Design**: Seamlessly adapts from mobile to desktop
- **Dark Mode**: System-aware theme with manual toggle, persisted in LocalStorage
- **Smooth Animations**: Page transitions and micro-interactions
- **Form Validation**: Real-time inline validation with clear error messages
- **Accessibility**: Semantic HTML, ARIA labels, keyboard navigation support

## Tech Stack

- **Framework**: Angular 17+ with NgModules architecture
- **Styling**: Tailwind CSS 3.x with custom design system
- **Charts**: ng2-charts (Chart.js wrapper)
- **Date Utilities**: date-fns
- **State Management**: RxJS BehaviorSubjects
- **Testing**: Jest with jest-preset-angular
- **Language**: TypeScript 5.4

## Project Structure

```
src/app/
├── core/
│   ├── models/           # TypeScript interfaces (Expense, UIState)
│   ├── services/         # ExpenseService, UiStateService
│   └── utils/            # CSV export utility
├── features/
│   ├── dashboard/        # Dashboard with charts and summary cards
│   │   ├── summary-cards/
│   │   ├── category-chart/
│   │   ├── trend-chart/
│   │   └── recent-transactions/
│   └── expenses/         # Expense CRUD operations
│       ├── expense-form/
│       ├── expenses-list/
│       ├── expense-table/
│       ├── expense-card-list/
│       ├── search-filter-bar/
│       └── pagination/
└── shared/
    ├── components/       # Header, Footer, ConfirmDialog
    └── pipes/            # CurrencyFormatPipe
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm 9+

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd expense-tracker

# Install dependencies
npm install

# Start development server
npm start
```

The application will be available at `http://localhost:4200`.

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start development server |
| `npm run build` | Build for production |
| `npm test` | Run unit tests with Jest |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Generate test coverage report |

## Design Decisions

### Architecture

1. **NgModules over Standalone Components**: Chose NgModules for better organization of feature-based modules (Dashboard, Expenses) and shared components.

2. **Service-based State Management**: Used RxJS BehaviorSubjects in services instead of NgRx/NGRX for simplicity. This provides reactive updates without the boilerplate of a full state management library.

3. **Container/Presentational Pattern**: Container components (ExpensesListComponent, DashboardComponent) handle data fetching and state, while presentational components (ExpenseTableComponent, SummaryCardsComponent) focus on rendering.

### Data Persistence

1. **Versioned Storage Keys**: Using `expenses_v1` and `expenses_ui_state_v1` allows for future schema migrations without breaking existing user data.

2. **Graceful Error Handling**: LocalStorage operations are wrapped in try-catch blocks to handle corrupted data or quota exceeded errors.

3. **Immediate Persistence**: All CRUD operations immediately sync to LocalStorage to prevent data loss.

### UI/UX

1. **Mobile-First Responsive Design**: Base styles target mobile, with breakpoints adding complexity for larger screens.

2. **Dark Mode Strategy**: Using Tailwind's `class` strategy with `dark:` prefix for complete theme control, persisted separately from UI state.

3. **Debounced Search**: 300ms debounce prevents excessive filtering operations while typing.

4. **Custom Typography**: Outfit (body text) and Bricolage Grotesque (headings) fonts for a distinctive, modern look.

### Trade-offs

1. **Bundle Size**: Chart.js adds ~150KB to the bundle. Considered lightweight alternatives but chose Chart.js for its extensive documentation and feature set.

2. **No Backend Integration**: Designed as a frontend-only application per requirements. The service layer could easily be extended to support API calls.

3. **Client-side Pagination**: All filtering, sorting, and pagination happens in-memory. Works well for typical personal expense tracking (hundreds to low thousands of entries).

## LocalStorage Schema

### expenses_v1

```typescript
interface Expense {
  id: number;              // Auto-generated unique integer
  title: string;           // Required, min 2 characters
  category: string;        // Required, from predefined list
  amount: number;          // Required, must be > 0
  date: string;            // ISO date string (YYYY-MM-DD)
  note?: string;           // Optional description
  createdAt: string;       // ISO timestamp, auto-generated
}
```

### expenses_ui_state_v1

```typescript
interface UIState {
  searchKeyword: string;
  selectedCategory: string | null;
  dateFrom: string | null;
  dateTo: string | null;
  sortBy: 'date' | 'amount' | 'title';
  sortDir: 'asc' | 'desc';
  pagination: {
    page: number;
    pageSize: number;
  };
}
```

### expenses_theme_v1

```typescript
interface ThemeState {
  darkMode: boolean;
}
```

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Test Coverage

The test suite covers:

- **ExpenseService**: CRUD operations, LocalStorage persistence, filtering/sorting, analytics calculations
- **UiStateService**: State management, persistence, theme toggling
- **CSV Export Utility**: File generation, special character handling, cleanup
- **CurrencyFormatPipe**: Number formatting, edge cases

### Mocking Strategy

- LocalStorage is mocked using Jest spies to isolate tests from browser storage
- `matchMedia` is mocked for theme detection tests
- DOM methods (`createElement`, `appendChild`) are mocked for download tests

## Categories

The following expense categories are available:

- Groceries
- Transport
- Bills
- Entertainment
- Shopping
- Health
- Food & Dining
- Travel
- Education
- Other

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Future Enhancements

Potential improvements for future versions:

1. **Data Sync**: Cloud backup/sync with user authentication
2. **Budget Goals**: Set monthly/category budgets with alerts
3. **Recurring Expenses**: Automatic entry for regular expenses
4. **Multi-currency**: Support for different currencies with conversion
5. **Data Import**: Import from bank statements or other apps
6. **Reports**: Generate detailed expense reports (PDF/Excel)
7. **PWA**: Offline-first Progressive Web App capabilities

## License

This project is licensed under the MIT License.
