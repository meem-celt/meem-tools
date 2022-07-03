import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedModuleModule } from 'src/app/shared-module/shared-module.module';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { ModalModule } from 'ngx-bootstrap/modal';
import { NgxFileDropModule } from 'ngx-file-drop';

import { CommonSidePaneComponent } from './common-side-pane.component';

//Revenue-reconcilation-pane
import { RevenueReconcilationPaneComponent } from './revenue-reconcilation-pane/revenue-reconcilation-pane.component';
import { RevenueReconComponent } from './revenue-reconcilation-pane/revenue-recon/revenue-recon.component';
import { RevenueReconInfoComponent } from './revenue-reconcilation-pane/revenue-recon/revenue-recon-info/revenue-recon-info.component';
import { ReconHistoryComponent } from './revenue-reconcilation-pane/recon-history/recon-history.component';
import { RevenueReconGoalLevelComponent } from './revenue-reconcilation-pane/revenue-recon/revenue-recon-goal-level/revenue-recon-goal-level.component';

//History-side-pane
import { HistoryPaneComponent } from './history-side-pane/history-pane/history-pane.component';
import { PushHistoryComponent } from './history-side-pane/history-pane/push-history/push-history.component';
import { ContextualPushHistoryComponent } from './history-side-pane/history-pane/push-history/contextual-push-history/contextual-push-history.component';
import { GlobalPushHistoryComponent } from './history-side-pane/history-pane/push-history/global-push-history/global-push-history.component';
import { DebugLogMessageComponent } from './history-side-pane/history-pane/push-history/debug-log-message/debug-log-message.component';
import { ContextualLevelPushHistoryComponent } from './history-side-pane/history-pane/push-history/contextual-push-history/contextual-level-push-history/contextual-level-push-history.component';
import { HistoryTabsComponent } from './history-side-pane/history-pane/history-tabs/history-tabs.component';
import { CommentsComponent } from './history-side-pane/history-pane/comments/comments.component';
import { DetailViewComponent } from './history-side-pane/history-pane/detail-view/detail-view.component';
import { GlobalViewComponent } from './history-side-pane/history-pane/global-view/global-view.component';

//Reports-pane
import { ReportsDownloadComponent } from './reports-download/reports-download.component';
import { ShareWithComponent } from './reports-download/share-with/share-with.component';
import { ContextualReportsComponent } from './reports-download/contextual-reports/contextual-reports.component';
import { GlobalReportsComponent } from './reports-download/global-reports/global-reports.component';
import { ReportsHistoryComponent } from './reports-download/reports-history/reports-history.component';
import { ReportFormComponent } from './reports-download/report-form/report-form.component';

import { DashboardModule } from '../dashboard-module/dashboard.module';
import { CreativeRepositoryPaneComponent } from './creative-repository-pane/creative-repository-pane.component';
import { NotificationSidePaneComponent } from './notification-side-pane/notification-side-pane.component';
import { PermissionsComponent } from './permissions/permissions.component';
import { ReattributionComponent } from './reattribution-side-pane/reattribution.component';
import { FormPaneComponent } from './form-pane/form-pane.component';
import { GoalPaneComponent } from './goal-pane/goal-pane.component';
import { LineItemPaneComponent } from './line-item-pane/line-item-pane.component';
import { LeadSummaryPaneComponent } from './lead-summary-pane/lead-summary-pane.component';
import { LeadPaneComponent } from './lead-summary-pane/lead-pane/lead-pane.component';
import { LineItemsListComponent } from './lead-summary-pane/lead-pane/line-items-list/line-items-list.component';
import { ApprovalTabComponent } from './lead-summary-pane/approval-tab/approval-tab.component';
import { TicketPaneComponent } from './ticket-summary-pane/ticket-pane/ticket-pane.component';
import { TicketSummaryPaneComponent } from './ticket-summary-pane/ticket-summary-pane.component';
import { ActionItemPaneComponent } from './action-item-pane/action-item-pane.component';
import { ActionItemsComponent } from './form-pane/action-items/action-items.component';
import { NewsFeedPaneComponent } from './news-feed-pane/news-feed-pane.component';
import { NotificationDetailsComponent } from './notification-side-pane/notification-details/notification-details.component';

import { ApiService } from '../_services/api.service';
import { FilterPipe } from '../_pipes/filter/filter.pipe';
import { IconHtmlPipe } from '../shared-module/_pipes/icon-html/icon-html.pipe';

@NgModule({
  declarations: [
    CommonSidePaneComponent,
    RevenueReconGoalLevelComponent,
    RevenueReconcilationPaneComponent,
    RevenueReconComponent,
    RevenueReconInfoComponent,
    ReconHistoryComponent,
    HistoryPaneComponent, 
    GlobalPushHistoryComponent, 
    ContextualPushHistoryComponent, 
    PushHistoryComponent, 
    DebugLogMessageComponent, 
    ContextualLevelPushHistoryComponent, 
    HistoryTabsComponent, 
    GlobalViewComponent, 
    DetailViewComponent, 
    CommentsComponent,
    CreativeRepositoryPaneComponent,
    NotificationSidePaneComponent,
    PermissionsComponent,
    ReattributionComponent,
    FormPaneComponent,
    ActionItemsComponent,
    GoalPaneComponent,
    LineItemPaneComponent,
    LeadSummaryPaneComponent,
    LeadPaneComponent,
    LineItemsListComponent,
    ApprovalTabComponent,
    TicketPaneComponent,
    TicketSummaryPaneComponent,
    ReportsDownloadComponent,
    ShareWithComponent,
    ContextualReportsComponent,
    GlobalReportsComponent,
    ReportsHistoryComponent,
    ReportFormComponent,
    ActionItemPaneComponent,
    NewsFeedPaneComponent,
    NotificationDetailsComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModuleModule,
    TooltipModule.forRoot(),
    AccordionModule.forRoot(),
    NgxFileDropModule,
    ModalModule.forRoot(),
    DashboardModule
  ],
  exports: [
    CommonSidePaneComponent
  ],
  providers: [
    ApiService, 
    FilterPipe, 
    IconHtmlPipe
  ]
})
export class CommonSidePaneModule { }
