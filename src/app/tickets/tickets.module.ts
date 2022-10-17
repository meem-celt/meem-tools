import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { TicketsComponent } from './tickets/tickets.component';
import { TicketsRoutingModule } from './tickets-routing.module';
import { TicketsFiltersComponent } from './tickets-filters/tickets-filters.component';
import { TicketDetailComponent } from './ticket-detail/ticket-detail.component';
import { CreatedTodayWidgetComponent } from './created-today-widget/created-today-widget.component';
import { TicketTimelineComponent } from '../tickets/ticket-timeline/ticket-timeline.component';

@NgModule({
  declarations: [
    TicketsComponent, 
    TicketsFiltersComponent, 
    TicketDetailComponent, 
    CreatedTodayWidgetComponent,
    TicketTimelineComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModuleModule,
    TicketsRoutingModule
  ],
  exports: [
    TicketTimelineComponent
  ]
})
export class TicketsModule { }
