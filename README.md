# ExpenseTracker

ExpenseTracker is an Angular 21 application for managing personal finances. It includes authentication, category and transaction management, dashboard analytics, a calendar view, and PDF export.

## Project overview

This project uses:

- Angular 21 standalone components
- Angular Router for lazy-loaded pages
- HTTP integration with a backend API
- Bootstrap 5 for UI styling
- Chart.js for dashboard visualizations
- jsPDF + html2canvas for PDF export

## Core functionality

### Authentication

- Register a new user
- Login with email and password
- Store JWT token in local storage
- Protect dashboard, categories, transactions, and calendar routes with `authGuard`
- Auto-load the user profile on app startup

### Dashboard

The dashboard page provides:

- Summary of total transactions, income, expense, and balance
- Doughnut charts for income and expense by category
- Recent transactions list
- PDF export access

### Categories

The categories page allows the user to:

- View all categories for the logged-in user
- Add new categories for `Income` or `Expense`
- Filter categories by type
- Delete categories

### Transactions

The transactions page supports:

- Listing all user transactions
- Filtering by transaction type (`all`, `Income`, `Expense`)
- Adding new transactions
- Editing existing transactions
- Deleting transactions
- Selecting categories based on transaction type
- Opening the export PDF modal

### Calendar

The calendar page provides:

- Monthly calendar view with day-by-day transaction summaries
- Navigation between months
- Selection of a day to view detailed transactions
- Highlighting of today’s date

### PDF export

The export component allows the user to:

- Choose a date range or select month/year
- Request export data from the backend
- Generate a downloadable PDF report
- View totals and category-wise spending in the export preview

## Application structure

- `src/app/app.ts` — root app component and navbar wrapper
- `src/app/app.routes.ts` — route configuration
- `src/app/app.config.ts` — application providers and router
- `src/app/guards/auth.guard.ts` — protects routes from unauthenticated access
- `src/app/services/auth.service.ts` — authentication and user profile management
- `src/app/services/category.service.ts` — category CRUD + category-wise data
- `src/app/services/transaction.service.ts` — transaction CRUD and summary
- `src/app/services/export-pdf.service.ts` — export PDF request handling
- `src/app/models/index.ts` — shared data interfaces
- `src/app/layout/navbar/` — site navigation component
- `src/app/pages/auth/` — login and registration pages
- `src/app/pages/dashboard/` — analytics dashboard
- `src/app/pages/categories/` — category management
- `src/app/pages/transactions/` — transaction manager
- `src/app/pages/calendar/` — calendar transaction view
- `src/app/components/shared/export-pdf/` — reusable PDF export component

## Backend API endpoints

The frontend expects these backend APIs:

- `POST /api/Auth/Register`
- `POST /api/Auth/Login`
- `GET /api/Auth/getUserProfileData`
- `GET /api/Category/getAllCategory`
- `GET /api/Category/getCategoryWiseData`
- `POST /api/Category/AddCategory`
- `DELETE /api/Category/DeleteCategory`
- `GET /api/Transactions/getAllTransactions`
- `GET /api/Transactions/getTransactionSummary`
- `POST /api/Transactions/AddTransaction`
- `PUT /api/Transactions/updateTransaction`
- `DELETE /api/Transactions/DeleteTransaction`
- `POST /api/Transactions/export-pdf`

All protected requests include bearer authorization headers from the stored token.

## Running locally

1. Install dependencies:

```bash
npm install
```

2. Start the app:

```bash
npm start
```

3. Open the app in a browser:

```bash
http://localhost:4200/
```

## Build and test scripts

- `npm start` — run the dev server
- `npm build` — build the production bundle
- `npm test` — run unit tests

## Notes

- Navbar is hidden on `/login` and `/register` pages.
- User session persists across refreshes using `localStorage` for `userId`, `token`, and `userProfile`.
- The app is configured for local API calls to `https://localhost:7229`.
