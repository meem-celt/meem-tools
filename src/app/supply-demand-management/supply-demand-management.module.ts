import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SdmComponent } from './sdm/sdm.component';
import { SupplyDemandManagementRoutingModule } from './supply-demand-management.routing';
import { CalendarModule } from '../calendar/calendar.module';
import { DayDetailComponent } from './day-detail/day-detail.component';
import { PropertyComponent } from './property/property.component';



@NgModule({
  declarations: [
    SdmComponent,
    DayDetailComponent,
    PropertyComponent
  ],
  imports: [
    CommonModule,
    SupplyDemandManagementRoutingModule,
    CalendarModule
  ],
  
})
export class SupplyDemandManagementModule { }
