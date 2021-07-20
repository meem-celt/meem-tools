import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { TicketsComponent } from './tickets/tickets.component';
import { TicketsRoutingModule } from './tickets-routing.module';
import { TicketsFiltersComponent } from './tickets-filters/tickets-filters.component';
import { TicketDetailComponent } from './ticket-detail/ticket-detail.component';
import { CommonPaneModule } from '../common-pane/common-pane.module';
import { CreatedTodayWidgetComponent } from './created-today-widget/created-today-widget.component';

@NgModule({
  declarations: [
    TicketsComponent, 
    TicketsFiltersComponent, 
    TicketDetailComponent, 
    CreatedTodayWidgetComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    CommonPaneModule,
    SharedModuleModule,
    ReactiveFormsModule,
    SharedModuleModule,
    TicketsRoutingModule
  ]
})
export class TicketsModule { }
