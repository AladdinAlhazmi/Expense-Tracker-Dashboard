import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NgChartsModule } from 'ng2-charts';
import { SharedModule } from '@shared/shared.module';

import { DashboardComponent } from './dashboard.component';
import { SummaryCardsComponent } from './summary-cards/summary-cards.component';
import { CategoryChartComponent } from './category-chart/category-chart.component';
import { TrendChartComponent } from './trend-chart/trend-chart.component';
import { RecentTransactionsComponent } from './recent-transactions/recent-transactions.component';

@NgModule({
  declarations: [
    DashboardComponent,
    SummaryCardsComponent,
    CategoryChartComponent,
    TrendChartComponent,
    RecentTransactionsComponent
  ],
  imports: [
    SharedModule,
    RouterModule,
    NgChartsModule
  ],
  exports: [
    DashboardComponent
  ]
})
export class DashboardModule { }

