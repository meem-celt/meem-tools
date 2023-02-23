import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { TicketsSummaryComponent } from './tickets-summary/tickets-summary.component';
import { TicketDetailComponent } from './ticket-detail/ticket-detail.component';
import { TicketTimelineComponent } from './ticket-detail/ticket-timeline/ticket-timeline.component';
import { NotificationCenterComponent } from './notification-center/notification-center.component';
import { NotificationDetailsComponent } from './notification-center/notification-details/notification-details.component';
import { CreativesRepositoryComponent } from './creatives-repository/creatives-repository.component';
import { CreativeDetailComponent } from './creative-detail/creative-detail.component';
import { DashboardNewModule } from '../dashboard-new-module/dashboard-new.module';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { RouterModule } from '@angular/router';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { CoreModule } from '../core-module/core.module';
import { SimulationComponent } from './simulation/simulation.component';
import { CreateSimulationComponent } from './simulation/create-simulation/create-simulation.component';
import { BasicSimulationComponent } from './simulation/create-simulation/basic-simulation/basic-simulation.component';
import { SimulationDetailsComponent } from './simulation/simulation-details/simulation-details.component';
import { SimulationTargetingComponent } from './simulation/create-simulation/simulation-targeting/simulation-targeting.component';
import { SimulationTargetingFormComponent } from './simulation/create-simulation/simulation-targeting-form/simulation-targeting-form.component';
import { ToolsRoutingModule } from './tools-routing.module';

@NgModule({
  declarations: [
    TicketsSummaryComponent,
    TicketDetailComponent,
    TicketTimelineComponent,
    NotificationCenterComponent,
    NotificationDetailsComponent,
    CreativesRepositoryComponent,
    CreativeDetailComponent,
    SimulationComponent,
    CreateSimulationComponent,
    BasicSimulationComponent,
    SimulationDetailsComponent,
    SimulationTargetingComponent,
    SimulationTargetingFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    SharedModuleModule,
    ToolsRoutingModule,
    DashboardNewModule,
    TooltipModule.forRoot(),
    RouterModule,
    ReactiveFormsModule,
    AccordionModule.forRoot(),
    TabsModule.forRoot(),
    TooltipModule.forRoot(),
    CoreModule,
  ],
  exports: [
    TicketTimelineComponent,
    NotificationDetailsComponent
  ]
})
export class ToolsModule { }
