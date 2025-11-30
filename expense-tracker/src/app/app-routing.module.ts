import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ExpensesListComponent } from './features/expenses/expenses-list/expenses-list.component';
import { ExpenseFormComponent } from './features/expenses/expense-form/expense-form.component';

const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
    title: 'Dashboard - Expense Tracker'
  },
  {
    path: 'expenses',
    component: ExpensesListComponent,
    title: 'Expenses - Expense Tracker'
  },
  {
    path: 'expenses/new',
    component: ExpenseFormComponent,
    title: 'Add Expense - Expense Tracker'
  },
  {
    path: 'expenses/:id/edit',
    component: ExpenseFormComponent,
    title: 'Edit Expense - Expense Tracker'
  },
  {
    path: '**',
    redirectTo: ''
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
