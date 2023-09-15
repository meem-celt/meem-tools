import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

/* Dashboard Components */
import { DashboardComponent } from './dashboard.component';
import { CommonWidgetComponent } from './common-widget/common-widget.component';
import { ChartHeaderComponent } from './common-widget/chart-header/chart-header.component';
import { LineBarChartComponent } from './common-widget/line-bar-chart/line-bar-chart.component';
import { DonutPieChartComponent } from './common-widget/donut-pie-chart/donut-pie-chart.component';
import { ProgressChartComponent } from './common-widget/progress-chart/progress-chart.component';
import { ScorecardChartComponent } from './common-widget/scorecard-chart/scorecard-chart.component';
import { ChartCellComponent } from './common-widget/table-chart/chart-cell/chart-cell.component';
import { TableChartComponent } from './common-widget/table-chart/table-chart.component';
import { ListPieChartComponent } from './common-widget/list-pie-chart/list-pie-chart.component';
import { DashboardDropdownComponent } from './common-widget/list-pie-chart/dashboard-dropdown/dashboard-dropdown.component';
import { NotchHoverChartComponent } from './common-widget/notch-hover-chart/notch-hover-chart.component';
import { InfoComponent } from './common-widget/info/info.component';
import { TodayComponent } from './common-widget/today/today.component';
import { DashboardRoutingModule } from './dashboard-routing.module';

import { SharedModuleModule } from '../shared-module/shared-module.module';
import { GridsterComponent, GridsterItemComponent } from 'angular-gridster2';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { NgxEchartsModule } from 'ngx-echarts';

@NgModule({
  declarations: [
    DashboardComponent,
    CommonWidgetComponent,
    ChartHeaderComponent,
    LineBarChartComponent,
    DonutPieChartComponent,
    ProgressChartComponent,
    ScorecardChartComponent,
    ChartCellComponent,
    TableChartComponent,
    ListPieChartComponent,
    DashboardDropdownComponent,
    InfoComponent,
    TodayComponent,
    NotchHoverChartComponent
  ],
  imports: [
    SharedModuleModule,
    DashboardRoutingModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    GridsterComponent,
    GridsterItemComponent,
    BsDropdownModule.forRoot(),
    NgxEchartsModule.forRoot({
      echarts: () => import('echarts')
    })
  ],
  exports: [
    GridsterComponent,
    GridsterItemComponent,
    CommonWidgetComponent
  ],
})
export class DashboardModule { }
