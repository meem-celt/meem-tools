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

import { CommonSidePaneComponent } from './common-side-pane/common-side-pane.component';

//Revenue-reconcilation-pane
import { RevenueReconcilationPaneComponent } from '../common-side-pane/revenue-reconcilation-pane/revenue-reconcilation-pane.component';
import { RevenueReconComponent } from '../common-side-pane/revenue-reconcilation-pane/revenue-recon/revenue-recon.component';
import { RevenueReconInfoComponent } from '../common-side-pane/revenue-reconcilation-pane/revenue-recon/revenue-recon-info/revenue-recon-info.component';
import { ReconHistoryComponent } from '../common-side-pane/revenue-reconcilation-pane/recon-history/recon-history.component';
import { RevenueReconGoalLevelComponent } from './revenue-reconcilation-pane/revenue-recon/revenue-recon-goal-level/revenue-recon-goal-level.component';

//History-side-pane
import { HistoryPaneComponent } from '../common-side-pane/history-side-pane/history-pane/history-pane.component';
import { PushHistoryComponent } from '../common-side-pane/history-side-pane/history-pane/push-history/push-history.component';
import { ContextualPushHistoryComponent } from '../common-side-pane/history-side-pane/history-pane/push-history/contextual-push-history/contextual-push-history.component';
import { GlobalPushHistoryComponent } from '../common-side-pane/history-side-pane/history-pane/push-history/global-push-history/global-push-history.component';
import { DebugLogMessageComponent } from '../common-side-pane/history-side-pane/history-pane/push-history/debug-log-message/debug-log-message.component';
import { ApiService } from '../_services/api.service';
import { ContextualLevelPushHistoryComponent } from '../common-side-pane/history-side-pane/history-pane/push-history/contextual-push-history/contextual-level-push-history/contextual-level-push-history.component';
import { FilterPipe } from '../_pipes/filter/filter.pipe';
import { IconHtmlPipe } from '../shared-module/_pipes/icon-html/icon-html.pipe';
import { HistoryTabsComponent } from '../common-side-pane/history-side-pane/history-pane/history-tabs/history-tabs.component';

import { DashboardModule } from '../dashboard-module/dashboard.module';
import { CommentsComponent } from './history-side-pane/history-pane/comments/comments.component';
import { DetailViewComponent } from './history-side-pane/history-pane/detail-view/detail-view.component';
import { GlobalViewComponent } from './history-side-pane/history-pane/global-view/global-view.component';
import { CreativeRepositoryPaneComponent } from './creative-repository-pane/creative-repository-pane.component';
import { NotificationSidePaneComponent } from './notification-side-pane/notification-side-pane.component';
import { PermissionsComponent } from './permissions/permissions.component';
import { ReattributionComponent } from './reattribution-side-pane/reattribution.component';
import { GoalPaneComponent } from '../common-side-pane/goal-pane/goal-pane.component';
import { LineItemPaneComponent } from '../common-side-pane/line-item-pane/line-item-pane.component';
import { LeadSummaryPaneComponent } from '../common-side-pane/lead-summary-pane/lead-summary-pane.component';
import { LeadPaneComponent } from '../common-side-pane/lead-summary-pane/lead-pane/lead-pane.component';
import { LineItemsListComponent } from '../common-side-pane/lead-summary-pane/lead-pane/line-items-list/line-items-list.component';
import { ApprovalTabComponent } from '../common-side-pane/lead-summary-pane/approval-tab/approval-tab.component';
import { TicketPaneComponent } from '../common-side-pane/ticket-summary-pane/ticket-pane/ticket-pane.component';
import { TicketSummaryPaneComponent } from '../common-side-pane/ticket-summary-pane/ticket-summary-pane.component';
import { NotificationDetailsComponent } from './notification-side-pane/notification-details/notification-details.component';
import { NotificationPopupComponent } from './notification-side-pane/notification-popup/notification-popup.component';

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
    GoalPaneComponent,
    LineItemPaneComponent,
    LeadSummaryPaneComponent,
    LeadPaneComponent,
    LineItemsListComponent,
    ApprovalTabComponent,
    TicketPaneComponent,
    TicketSummaryPaneComponent,
    NotificationDetailsComponent,
    NotificationPopupComponent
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
    CommonSidePaneComponent,
    NotificationPopupComponent,
    NotificationDetailsComponent
  ],
  providers: [
    ApiService, 
    FilterPipe, 
    IconHtmlPipe
  ]
})
export class CommonSidePaneModule { }
