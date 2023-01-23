import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SdmComponent } from './sdm/sdm.component';
import { SupplyDemandManagementRoutingModule } from './supply-demand-management.routing';
import { CalendarModule } from '../calendar/calendar.module';
import { DayDetailComponent } from './day-detail/day-detail.component';
import { PropertyComponent } from './property/property.component';
import { SharedModuleModule } from '../shared-module/shared-module.module';



@NgModule({
  declarations: [
    SdmComponent,
    DayDetailComponent,
    PropertyComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    SupplyDemandManagementRoutingModule,
    CalendarModule
  ],
  
})
export class SupplyDemandManagementModule { }
