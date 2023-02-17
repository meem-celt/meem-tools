import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { TicketsSummaryComponent } from './tickets-summary/tickets-summary.component';
import { TicketDetailComponent } from './ticket-detail/ticket-detail.component';
import { TicketTimelineComponent } from './ticket-detail/ticket-timeline/ticket-timeline.component';
import { NotificationCenterComponent } from './notification-center/notification-center.component';
import { NotificationDetailsComponent } from './notification-center/notification-details/notification-details.component';
import { CreativesRepositoryComponent } from './creatives-repository/creatives-repository.component';
import { CreativeDetailComponent } from './creative-detail/creative-detail.component';
import { ToolsRoutingModule } from './tools-routing.module';
import { DashboardNewModule } from '../dashboard-new-module/dashboard-new.module';
import { TooltipModule } from 'ngx-bootstrap/tooltip';

@NgModule({
  declarations: [
    TicketsSummaryComponent,
    TicketDetailComponent,
    TicketTimelineComponent,
    NotificationCenterComponent,
    NotificationDetailsComponent,
    CreativesRepositoryComponent,
    CreativeDetailComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    SharedModuleModule,
    ToolsRoutingModule,
    DashboardNewModule,
    TooltipModule.forRoot()
  ],
  exports: [
    TicketTimelineComponent,
    NotificationDetailsComponent
  ]
})
export class ToolsModule { }
