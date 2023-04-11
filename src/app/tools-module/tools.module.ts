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
import { RevenueReconComponent } from './revenue-recon/revenue-recon.component';
import { RevenueDrillDownComponent } from './revenue-drill-down/revenue-drill-down.component';
import { RevenueFiltersComponent } from './revenue-drill-down/revenue-filters/revenue-filters.component';
import { SelectOrgComponent } from './revenue-drill-down/revenue-filters/select-org/select-org.component';
import { RevenueReconciledComponent } from './revenue-drill-down/revenue-reconciled/revenue-reconciled.component';
import { FileIngestionSystemComponent } from './file-ingestion-system/file-ingestion-system.component';
import { FileHistoryComponent } from './file-ingestion-system/file-history/file-history.component';
import { HistoryComponent } from './file-ingestion-system/file-history/history/history.component';
import { SupplyCenterComponent } from './supply-center/supply-center.component';
import { SummaryTableComponent } from './supply-center/summary-table/summary-table.component';
import { SupplyDemandManagementComponent } from './supply-demand-management/supply-demand-management.component';
import { DayDetailComponent } from './supply-demand-management/day-detail/day-detail.component';
import { PropertyComponent } from './supply-demand-management/day-detail/property/property.component';
import { CalenderComponent } from './supply-demand-management/calender/calender.component';
import { ToolsRoutingModule } from './tools-routing.module';
import { DashboardNewModule } from '../dashboard-new-module/dashboard-new.module';
import { DashboardModule } from '../dashboard-module/dashboard.module';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { FullCalendarModule } from '@fullcalendar/angular';
import { NgxFileDropModule } from 'ngx-file-drop';

@NgModule({
  declarations: [
    TicketsSummaryComponent,
    TicketDetailComponent,
    TicketTimelineComponent,
    NotificationCenterComponent,
    NotificationDetailsComponent,
    CreativesRepositoryComponent,
    CreativeDetailComponent,
    RevenueReconComponent,
    RevenueDrillDownComponent,
    RevenueFiltersComponent,
    SelectOrgComponent,
    RevenueReconciledComponent,
    FileIngestionSystemComponent,
    FileHistoryComponent,
    HistoryComponent,
    SupplyCenterComponent,
    SummaryTableComponent,
    SupplyDemandManagementComponent,
    DayDetailComponent,
    PropertyComponent,
    CalenderComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    SharedModuleModule,
    ToolsRoutingModule,
    DashboardNewModule,
    DashboardModule,
    TooltipModule.forRoot(),
    FullCalendarModule,
    NgxFileDropModule
  ],
  exports: [
    TicketTimelineComponent,
    NotificationDetailsComponent
  ]
})
export class ToolsModule { }
