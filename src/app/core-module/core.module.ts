import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { CoreRoutingModule } from './core-routing.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { LeadSummaryComponent } from './lead-summary/lead-summary.component';

import { InfoComponent } from './lead-summary/info/info.component';
import { TodayComponent } from './lead-summary/today/today.component';
import { RevenueComponent } from './lead-summary/revenue/revenue.component';
import { LeadDetailComponent } from './lead-detail/lead-detail.component';
import { DeliveryStatusComponent } from './lead-detail/delivery-status/delivery-status.component';
import { DeliveryCardsComponent } from './lead-detail/delivery-status/delivery-cards/delivery-cards.component';
import { CampaignSummaryPaneComponent } from './lead-detail/campaign-summary-pane/campaign-summary-pane.component';
import { PaneCloseDirective } from './_directives/paneClose/pane-close.directive';
import { LeadLIPaneComponent } from './lead-detail/lead-li-pane/lead-li-pane.component';
import { LineItemDetailComponent } from './line-item-detail/line-item-detail.component';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { GoalDetailComponent } from './goal-detail/goal-detail.component';
import { GoalMetadataComponent } from './goal-detail/goal-metadata/goal-metadata.component';
import { GoalDeliveryStatusComponent } from './goal-detail/goal-delivery-status/goal-delivery-status.component';
import { GoalSummaryComponent } from './goal-detail/goal-summary/goal-summary.component';
import { OverallComponent } from './lead-summary/revenue/overall/overall.component';
import { CampaignDetailComponent } from './campaign-detail/campaign-detail.component';
import { LeadGoalPaneComponent } from './lead-detail/lead-goal-pane/lead-goal-pane.component';
import { RevenueReconcilationPaneComponent } from './lead-detail/revenue-reconcilation-pane/revenue-reconcilation-pane.component';
import { RevenueReconcilationEditPaneComponent } from './lead-detail/revenue-reconcilation-edit-pane/revenue-reconcilation-edit-pane.component';
import { RevenueReconComponent } from './lead-detail/revenue-reconcilation-pane/revenue-recon/revenue-recon.component';
import { RevenueReconInfoComponent } from './lead-detail/revenue-reconcilation-pane/revenue-recon/revenue-recon-info/revenue-recon-info.component';
import { ReconHistoryComponent } from './lead-detail/revenue-reconcilation-pane/recon-history/recon-history.component';
import { RevenueChartToggleComponent } from './revenue-chart-toggle/revenue-chart-toggle.component';
import { SnackbarService } from '../snackbar/service/snackbar.service';
import { SnackbarModule } from '../snackbar/snackbar.module';
import { RevenueGraphComponent } from './lead-summary/revenue/revenue-graph/revenue-graph.component';
import { CommonPaneModule } from '../common-pane/common-pane.module';
import { LeadSummaryPaneComponent } from './lead-summary/lead-summary-pane/lead-summary-pane.component';
import { LeadPaneComponent } from './lead-summary/lead-summary-pane/lead-pane/lead-pane.component';
import { LineItemsListComponent } from './lead-summary/lead-summary-pane/lead-pane/line-items-list/line-items-list.component';
import { ApprovalTabComponent } from './lead-summary/lead-summary-pane/approval-tab/approval-tab.component';
import { AdDetailComponent } from './ad-detail/ad-detail.component';
import { AdDeliveryStatusComponent } from './ad-detail/ad-delivery-status/ad-delivery-status.component';
import { AdSummaryComponent } from './ad-detail/ad-summary/ad-summary.component';
import { ProposalDetailComponent } from './proposal-detail/proposal-detail.component';
import { ProposalLineItemDetailComponent } from './proposal-line-item-detail/proposal-line-item-detail.component';

@NgModule({
  declarations: [
    InfoComponent,
    TodayComponent,
    RevenueComponent,
    LeadSummaryComponent,
    LeadDetailComponent,
    DeliveryStatusComponent,
    DeliveryCardsComponent,
    CampaignSummaryPaneComponent,
    PaneCloseDirective,
    LeadLIPaneComponent,
    LineItemDetailComponent,
    GoalDetailComponent,
    GoalMetadataComponent,
    GoalDeliveryStatusComponent,
    GoalSummaryComponent,
    OverallComponent,
    CampaignDetailComponent,
    LeadGoalPaneComponent,
    RevenueReconcilationPaneComponent,
    RevenueReconcilationEditPaneComponent,
    RevenueReconComponent,
    RevenueReconInfoComponent,
    ReconHistoryComponent,
    RevenueChartToggleComponent,
    RevenueGraphComponent,
    LeadSummaryPaneComponent,
    LeadPaneComponent,
    LineItemsListComponent,
    ApprovalTabComponent,
    AdDetailComponent,
    AdDeliveryStatusComponent,
    ApprovalTabComponent,
    AdSummaryComponent,
    ProposalDetailComponent,
    ProposalLineItemDetailComponent,
    ApprovalTabComponent
  ],
  imports: [
    CommonModule,
    CoreRoutingModule,
    SharedModuleModule,
    ReactiveFormsModule,
    AccordionModule.forRoot(),
    TabsModule.forRoot(),
    TooltipModule.forRoot(),
    SnackbarModule,
    RouterModule,
    CommonPaneModule,
  ],
  exports: [
    LeadGoalPaneComponent,
    LeadLIPaneComponent,
    RevenueReconcilationEditPaneComponent,
    RevenueReconcilationPaneComponent,
    GoalSummaryComponent,
    LeadSummaryPaneComponent,
    LeadPaneComponent,
    LineItemsListComponent,
    ApprovalTabComponent,
  ],
  providers: [
    SnackbarService
  ]
})
export class CoreModule { }
