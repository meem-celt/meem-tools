import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SdmComponent } from './sdm/sdm.component';
import { SupplyDemandManagementRoutingModule } from './supply-demand-management.routing';
import { CalendarModule } from '../calendar/calendar.module';
import { DayDetailComponent } from './day-detail/day-detail.component';
import { PropertyComponent } from './property/property.component';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { GridsterComponent, GridsterItemComponent } from 'angular-gridster2';
import { DashboardModule } from '../dashboard-module/dashboard.module';
import { SupplyCenterComponent } from './supply-center/supply-center.component';
import { SummaryTableComponent } from './summary-table/summary-table.component';



@NgModule({
  declarations: [
    SdmComponent,
    DayDetailComponent,
    PropertyComponent,
    SupplyCenterComponent,
    SummaryTableComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    SupplyDemandManagementRoutingModule,
    CalendarModule,
    GridsterComponent,
    GridsterItemComponent,
    DashboardModule
  ],
  
})
export class SupplyDemandManagementModule { }
