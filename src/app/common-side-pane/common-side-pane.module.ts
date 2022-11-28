import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { ModalModule } from 'ngx-bootstrap/modal';
import { NgxFileDropModule } from 'ngx-file-drop';
import { SharedModuleModule } from 'src/app/shared-module/shared-module.module';
import { TicketsModule } from 'src/app/tickets-module/tickets.module';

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
import { CreativePaneComponent } from './creative-pane/creative-pane.component';
import { PermissionsPaneComponent } from './permissions-pane/permissions-pane.component';
import { ReattributionPaneComponent } from './reattribution-pane/reattribution-pane.component';
import { FormPaneComponent } from './form-pane/form-pane.component';
import { GoalPaneComponent } from './goal-pane/goal-pane.component';
import { LineItemPaneComponent } from './line-item-pane/line-item-pane.component';
import { LeadPaneComponent } from './lead-pane/lead-pane.component';
import { LeadSummaryTabComponent } from './lead-pane/lead-summary-tab/lead-summary-tab.component';
import { LineItemsListComponent } from './lead-pane/lead-summary-tab/line-items-list/line-items-list.component';
import { ApprovalTabComponent } from './lead-pane/approval-tab/approval-tab.component';
import { TicketPaneComponent } from './ticket-pane/ticket-pane.component';
import { ActionItemPaneComponent } from './action-item-pane/action-item-pane.component';
import { ActionItemsComponent } from './form-pane/action-items/action-items.component';
import { NewsFeedPaneComponent } from './news-feed-pane/news-feed-pane.component';
import { NotificationSidePaneComponent } from './notification-side-pane/notification-side-pane.component';

import { ApiService } from '../_services/api.service';
import { FilterPipe } from '../_pipes/filter/filter.pipe';
import { IconHtmlPipe } from '../shared-module/_pipes/icon-html/icon-html.pipe';
import { NotificationModule } from '../notification-module/notification.module';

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
    CreativePaneComponent,
    PermissionsPaneComponent,
    ReattributionPaneComponent,
    FormPaneComponent,
    ActionItemsComponent,
    GoalPaneComponent,
    LineItemPaneComponent,
    LeadPaneComponent,
    LeadSummaryTabComponent,
    LineItemsListComponent,
    ApprovalTabComponent,
    TicketPaneComponent,
    ReportsDownloadComponent,
    ShareWithComponent,
    ContextualReportsComponent,
    GlobalReportsComponent,
    ReportsHistoryComponent,
    ReportFormComponent,
    ActionItemPaneComponent,
    NewsFeedPaneComponent,
    NotificationSidePaneComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModuleModule,
    TicketsModule,
    TooltipModule.forRoot(),
    AccordionModule.forRoot(),
    NgxFileDropModule,
    ModalModule.forRoot(),
    DashboardModule,
    NotificationModule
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
