import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { TicketsComponent } from './tickets/tickets.component';
import { TicketsRoutingModule } from './tickets-routing.module';
import { TicketsFiltersComponent } from './tickets-filters/tickets-filters.component';
import { TicketSummaryPaneComponent } from './ticket-summary-pane/ticket-summary-pane.component';
import { TicketPaneComponent } from './ticket-summary-pane/ticket-pane/ticket-pane.component';
import { TicketDetailComponent } from './ticket-detail/ticket-detail.component';
import { TicketTimelineComponent } from './ticket-timeline/ticket-timeline.component';
import { CommonPaneModule } from '../common-pane/common-pane.module';
import { CreatedTodayWidgetComponent } from './created-today-widget/created-today-widget.component';

@NgModule({
  declarations: [
    TicketsComponent, 
    TicketsFiltersComponent, TicketSummaryPaneComponent, TicketPaneComponent, TicketDetailComponent, TicketTimelineComponent, CreatedTodayWidgetComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    CommonPaneModule,
    ReactiveFormsModule,
    SharedModuleModule,
    TicketsRoutingModule
  ]
})
export class TicketsModule { }
