import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { TicketsComponent } from './tickets/tickets.component';
import { TicketsRoutingModule } from './tickets-routing.module';
import { TicketsFiltersComponent } from './tickets-filters/tickets-filters.component';

@NgModule({
  declarations: [
    TicketsComponent, 
    TicketsFiltersComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModuleModule,
    TicketsRoutingModule
  ]
})
export class TicketsModule { }
