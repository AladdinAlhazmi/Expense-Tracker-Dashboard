import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@shared/shared.module';

import { ExpenseFormComponent } from './expense-form/expense-form.component';
import { ExpensesListComponent } from './expenses-list/expenses-list.component';
import { ExpenseTableComponent } from './expense-table/expense-table.component';
import { ExpenseCardListComponent } from './expense-card-list/expense-card-list.component';
import { SearchFilterBarComponent } from './search-filter-bar/search-filter-bar.component';
import { PaginationComponent } from './pagination/pagination.component';

@NgModule({
  declarations: [
    ExpenseFormComponent,
    ExpensesListComponent,
    ExpenseTableComponent,
    ExpenseCardListComponent,
    SearchFilterBarComponent,
    PaginationComponent
  ],
  imports: [
    SharedModule,
    RouterModule
  ],
  exports: [
    ExpenseFormComponent,
    ExpensesListComponent
  ]
})
export class ExpensesModule { }

