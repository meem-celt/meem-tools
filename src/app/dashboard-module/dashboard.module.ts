import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from './dashboard/dashboard.component';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { RevenueChartComponent } from './revenue-chart/revenue-chart.component';
import { DashboardDropdownComponent } from './dashboard-dropdown/dashboard-dropdown.component';

@NgModule({
  declarations: [DashboardComponent, RevenueChartComponent],
  imports: [
    DashboardRoutingModule,
    CommonModule
  ]
})
export class DashboardModule { }
