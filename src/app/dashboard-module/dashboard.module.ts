import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

/* Dashboard Components */
import { DashboardComponent } from './dashboard/dashboard.component';
import { RevenueChartComponent } from './revenue-chart/revenue-chart.component';
import { RevenueBarChartComponent } from './revenue-bar-chart/revenue-bar-chart.component';
import { NumberWidgetComponent } from './number-widget/number-widget.component';

import { ChartistModule } from 'ng-chartist';

import { DashboardRoutingModule } from './dashboard-routing.module';

@NgModule({
  declarations: [
    DashboardComponent, 
    RevenueChartComponent,
    RevenueBarChartComponent,
    NumberWidgetComponent
  ],
  imports: [
    DashboardRoutingModule,
    ChartistModule,
    CommonModule
  ]
})
export class DashboardModule { }
