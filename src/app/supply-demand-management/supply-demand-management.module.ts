import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SdmComponent } from './sdm/sdm.component';
import { SupplyDemandManagementRoutingModule } from './supply-demand-management.routing';
import { CalendarModule } from '../calendar/calendar.module';



@NgModule({
  declarations: [
    SdmComponent
  ],
  imports: [
    CommonModule,
    SupplyDemandManagementRoutingModule,
    CalendarModule
  ],
  
})
export class SupplyDemandManagementModule { }
