import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { TicketsComponent } from './tickets/tickets.component';
import { TicketsRoutingModule } from './tickets-routing.module';
import { TicketDetailComponent } from './ticket-detail/ticket-detail.component';
import { CreatedTodayWidgetComponent } from './tickets/created-today-widget/created-today-widget.component';
import { TicketTimelineComponent } from './ticket-detail/ticket-timeline/ticket-timeline.component';
import { DashboardNewModule } from '../dashboard-new-module/dashboard-new.module';

@NgModule({
  declarations: [
    TicketsComponent, 
    TicketDetailComponent, 
    CreatedTodayWidgetComponent,
    TicketTimelineComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModuleModule,
    TicketsRoutingModule,
    DashboardNewModule
  ],
  exports: [
    TicketTimelineComponent
  ]
})
export class TicketsModule { }
