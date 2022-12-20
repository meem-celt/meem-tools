import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

/* Dashboard Components */
import { DashboardNewComponent } from './dashboard-new.component';
import { CommonWidgetComponent } from './common-widget/common-widget.component';
import { DashboardLoaderComponent } from './common-widget/dashboard-loader/dashboard-loader.component';
import { DashboardEmptyComponent } from './common-widget/dashboard-empty/dashboard-empty.component';
import { ChartHeaderComponent } from './common-widget/chart-header/chart-header.component';
import { LineBarChartComponent } from './common-widget/line-bar-chart/line-bar-chart.component';
import { SearchTableChartPipe } from 'src/app/_pipes/search-table-chart.pipe';
import { DashboardNewRoutingModule } from './dashboard-new-routing.module';

import { SharedModuleModule } from '../shared-module/shared-module.module';
import { GridsterComponent, GridsterItemComponent } from 'angular-gridster2';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { NgxEchartsModule } from 'ngx-echarts';

@NgModule({
  declarations: [
    DashboardNewComponent,
    CommonWidgetComponent,
    ChartHeaderComponent,
    DashboardEmptyComponent,
    DashboardLoaderComponent,
    LineBarChartComponent,
    SearchTableChartPipe
  ],
  imports: [
    SharedModuleModule,
    DashboardNewRoutingModule,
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
    CommonWidgetComponent
  ],
})
export class DashboardNewModule { }
