import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { TicketsComponent } from './tickets/tickets.component';
import { TicketsRoutingModule } from './tickets-routing.module';

@NgModule({
  declarations: [TicketsComponent],
  imports: [
    CommonModule,
    SharedModuleModule,
    TicketsRoutingModule
  ]
})
export class TicketsModule { }
