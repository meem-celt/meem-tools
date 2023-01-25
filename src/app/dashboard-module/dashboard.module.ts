import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

/* Dashboard Components */
import { DashboardComponent } from './dashboard.component';
import { CommonWidgetComponent } from './common-widget/common-widget.component';
import { CustomChartComponent } from './common-widget/custom-chart/custom-chart.component';
import { TableChartComponent } from './common-widget/table-chart/table-chart.component';
import { ChartCellComponent } from './common-widget/table-chart/chart-cell/chart-cell.component';
import { DonutPieChartComponent } from './common-widget/donut-pie-chart/donut-pie-chart.component';
import { LineBarChartComponent } from './common-widget/line-bar-chart/line-bar-chart.component';
import { ScorecardChartComponent } from './common-widget/scorecard-chart/scorecard-chart.component';
import { ProgressChartComponent } from './common-widget/progress-chart/progress-chart.component';
import { MultiTableChartComponent } from './common-widget/multi-table-chart/multi-table-chart.component';
import { MultiSelectCheckboxDropdownSmallComponent } from './multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small.component';
import { RevenueChartComponent } from './revenue-chart/revenue-chart.component';
import { NumberWidgetComponent } from './number-widget/number-widget.component';
import { FillRateWidgetComponent } from './fill-rate-widget/fill-rate-widget.component';
import { InventoryWidgetComponent } from './inventory-widget/inventory-widget.component';
import { RevenueProgressChartComponent } from './revenue-progress-chart/revenue-progress-chart.component';
import { RevenuePipelineChartComponent } from './revenue-pipeline-chart/revenue-pipeline-chart.component';
import { DateTogglerComponent } from './date-toggler/date-toggler.component';
import { TopHorizontalChartComponent } from './top-horizontal-chart/top-horizontal-chart.component';
import { ListPieWidgetComponent } from './list-pie-widget/list-pie-widget.component';
import { DashboardDropdownComponent } from './dashboard-dropdown/dashboard-dropdown.component';
import { DashboardMultiDropdownComponent } from './dashboard-multi-dropdown/dashboard-multi-dropdown.component';

import { ChartistModule } from 'ng-chartist';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { GridsterComponent, GridsterItemComponent } from 'angular-gridster2';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { DashboardLoaderComponent } from './dashboard-loader/dashboard-loader.component';
import { DashboardEmptyComponent } from './dashboard-empty/dashboard-empty.component';
import { ProgrammaticDashboardComponent } from './programmatic-dashboard/programmatic-dashboard.component';
import { RevenueLineChartComponent } from './revenue-chart/revenue-line-chart/revenue-line-chart.component';
import { RevenueBarChartComponent } from './revenue-chart/revenue-bar-chart/revenue-bar-chart.component';
import { ProgrammaticLineChartComponent } from './programmatic-dashboard/programmatic-line-chart/programmatic-line-chart.component';
import { ProgrammaticBarChartComponent } from './programmatic-dashboard/programmatic-bar-chart/programmatic-bar-chart.component';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { RevenueChartLineComponent } from './revenue-chart-line/revenue-chart-line.component';
import { RevenueChartBarComponent } from './revenue-chart-bar/revenue-chart-bar.component';
import { RevenueDailyComponent } from './revenue-daily/revenue-daily.component';
import { RevenueLineDailyComponent } from './revenue-daily/revenue-line-daily/revenue-line-daily.component';
import { RevenueBarDailyComponent } from './revenue-daily/revenue-bar-daily/revenue-bar-daily.component';
import { NgxEchartsModule } from 'ngx-echarts';
import { DashboardNewModule } from './../dashboard-new-module/dashboard-new.module'

@NgModule({
  declarations: [
    DashboardComponent, 
    MultiSelectCheckboxDropdownSmallComponent,
    RevenueChartComponent,
    NumberWidgetComponent,
    FillRateWidgetComponent,
    InventoryWidgetComponent,
    RevenueProgressChartComponent,
    RevenuePipelineChartComponent,
    TopHorizontalChartComponent,
    DateTogglerComponent,
    DashboardDropdownComponent,
    DashboardEmptyComponent,
    DashboardLoaderComponent,
    ProgrammaticDashboardComponent,
    RevenueLineChartComponent,
    RevenueBarChartComponent,
    ProgrammaticLineChartComponent,
    ProgrammaticBarChartComponent,
    RevenueChartLineComponent,
    RevenueChartBarComponent,
    RevenueDailyComponent,
    RevenueLineDailyComponent,
    RevenueBarDailyComponent,
    ListPieWidgetComponent,
    DashboardMultiDropdownComponent,
    CommonWidgetComponent,
    CustomChartComponent,
    TableChartComponent,
    ChartCellComponent,
    DonutPieChartComponent,
    LineBarChartComponent,
    ScorecardChartComponent,
    ProgressChartComponent,
    MultiTableChartComponent
  ],
  imports: [
    SharedModuleModule,
    DashboardRoutingModule,
    DashboardNewModule,
    ChartistModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    GridsterComponent,
    GridsterItemComponent,
    BsDropdownModule.forRoot(),
    TooltipModule.forRoot(),
    NgxEchartsModule.forRoot({
      echarts: () => import('echarts')
    })
  ],
  exports: [
    FormsModule,
    ReactiveFormsModule,
    DashboardDropdownComponent,
    CommonWidgetComponent
  ],
})
export class DashboardModule { }
