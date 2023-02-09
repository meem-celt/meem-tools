import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { TicketsComponent } from './tickets/tickets.component';
import { TicketsRoutingModule } from './tickets-routing.module';
import { TicketDetailComponent } from './ticket-detail/ticket-detail.component';
import { TicketTimelineComponent } from './ticket-detail/ticket-timeline/ticket-timeline.component';
import { DashboardNewModule } from '../dashboard-new-module/dashboard-new.module';

@NgModule({
  declarations: [
    TicketsComponent, 
    TicketDetailComponent, 
    TicketTimelineComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    TicketsRoutingModule,
    DashboardNewModule
  ],
  exports: [
    TicketTimelineComponent
  ]
})
export class TicketsModule { }
