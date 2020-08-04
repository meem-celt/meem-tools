import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

/* Dashboard Components */
import { DashboardComponent } from './dashboard/dashboard.component';
import { RevenueChartComponent } from './revenue-chart/revenue-chart.component';
import { RevenueBarChartComponent } from './revenue-bar-chart/revenue-bar-chart.component';
import { NumberWidgetComponent } from './number-widget/number-widget.component';
import { FillRateWidgetComponent } from './fill-rate-widget/fill-rate-widget.component';
import { InventoryWidgetComponent } from './inventory-widget/inventory-widget.component';
import { RevenueProgressChartComponent } from './revenue-progress-chart/revenue-progress-chart.component';
import { RevenuePipelineChartComponent } from './revenue-pipeline-chart/revenue-pipeline-chart.component';
import { DateTogglerComponent } from './date-toggler/date-toggler.component';

import { ChartistModule } from 'ng-chartist';

import { DashboardRoutingModule } from './dashboard-routing.module';
import { TopHorizontalChartComponent } from './top-horizontal-chart/top-horizontal-chart.component';

@NgModule({
  declarations: [
    DashboardComponent, 
    RevenueChartComponent,
    RevenueBarChartComponent,
    NumberWidgetComponent,
    FillRateWidgetComponent,
    InventoryWidgetComponent,
    RevenueProgressChartComponent,
    RevenuePipelineChartComponent,
    TopHorizontalChartComponent,
    DateTogglerComponent
  ],
  imports: [
    DashboardRoutingModule,
    ChartistModule,
    CommonModule
  ]
})
export class DashboardModule { }
