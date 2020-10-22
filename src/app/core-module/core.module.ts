import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { CoreRoutingModule } from './core-routing.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { LeadSummaryComponent } from './lead-summary/lead-summary.component';

import { InfoComponent } from './lead-summary/info/info.component';
import { TodayComponent } from './lead-summary/today/today.component';
import { RevenueComponent } from './lead-summary/revenue/revenue.component';
import { LeadDetailComponent } from './lead-detail/lead-detail.component';
import { LeadMetadataComponent } from './lead-detail/metadata/metadata.component';
import { DeliveryStatusComponent } from './lead-detail/delivery-status/delivery-status.component';
import { DictToArrayPipe } from '../_pipes/dictToArray/dict-to-array.pipe';
import { DeliveryCardsComponent } from './lead-detail/delivery-status/delivery-cards/delivery-cards.component';
import { CampaignSummaryPaneComponent } from './lead-detail/campaign-summary-pane/campaign-summary-pane.component';
import { LeadPaneComponent } from './lead-summary/lead-pane/lead-pane.component';
import { PaneCloseDirective } from './_directives/paneClose/pane-close.directive';
import { LeadLIPaneComponent } from './lead-detail/lead-li-pane/lead-li-pane.component';
import { LineItemDetailComponent } from './line-item-detail/line-item-detail.component';
import { LineItemTargetingSummaryComponent } from './lead-detail/lead-li-pane/line-item-targeting-summary/line-item-targeting-summary.component';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { LeadEditComponent } from './lead-detail/lead-edit/lead-edit.component';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { GoalDetailComponent } from './goal-detail/goal-detail.component';
import { GoalMetadataComponent } from './goal-detail/goal-metadata/goal-metadata.component';
import { GoalDeliveryStatusComponent } from './goal-detail/goal-delivery-status/goal-delivery-status.component';
import { GoalSummaryComponent } from './goal-detail/goal-summary/goal-summary.component';
import { OverallComponent } from './lead-summary/revenue/overall/overall.component';
import { SalesPersonComponent } from './lead-summary/revenue/sales-person/sales-person.component';
import { AdvertiserComponent } from './lead-summary/revenue/advertiser/advertiser.component';
import { AgencyComponent } from './lead-summary/revenue/agency/agency.component';
import { CampaignDetailComponent } from './campaign-detail/campaign-detail.component';
import { LeadGoalPaneComponent } from './lead-detail/lead-goal-pane/lead-goal-pane.component';
import { RevenueChartToggleComponent } from './revenue-chart-toggle/revenue-chart-toggle.component';
import { TopHalfActionComponent } from './common/top-half-action/top-half-action.component';
import { ObjectStatusComponent } from './common/object-status/object-status.component';
import { RevenueReconcilationEditPaneComponent } from './lead-detail/revenue-reconcilation-edit-pane/revenue-reconcilation-edit-pane.component';
import { RevenueReconcilationPaneComponent } from './lead-detail/revenue-reconcilation-pane/revenue-reconcilation-pane.component';
import { RevenueReconComponent } from './lead-detail/revenue-reconcilation-pane/revenue-recon/revenue-recon.component';
import { RevenueReconInfoComponent } from './lead-detail/revenue-reconcilation-pane/revenue-recon/revenue-recon-info/revenue-recon-info.component';
import { ReconHistoryComponent } from './lead-detail/revenue-reconcilation-pane/recon-history/recon-history.component';
import { SnackbarService } from '../snackbar/service/snackbar.service';
import { SnackbarModule } from '../snackbar/snackbar.module';


@NgModule({
  declarations: [
    InfoComponent,
    TodayComponent,
    RevenueComponent,
    LeadSummaryComponent,
    LeadDetailComponent,
    LeadMetadataComponent,
    DictToArrayPipe,
    DeliveryStatusComponent,
    DeliveryCardsComponent,
    CampaignSummaryPaneComponent,
    LeadPaneComponent,
    PaneCloseDirective,
    LeadLIPaneComponent,
    LineItemDetailComponent,
    LineItemTargetingSummaryComponent,
    LeadEditComponent,
    GoalDetailComponent,
    GoalMetadataComponent,
    GoalDeliveryStatusComponent,
    GoalSummaryComponent,
    OverallComponent,
    SalesPersonComponent,
    AdvertiserComponent,
    AgencyComponent,
    CampaignDetailComponent,
    LeadGoalPaneComponent,
    RevenueChartToggleComponent,
    CampaignDetailComponent,
    TopHalfActionComponent,
    ObjectStatusComponent,
    RevenueReconcilationEditPaneComponent,
    RevenueReconcilationPaneComponent,
    RevenueReconComponent,
    RevenueReconInfoComponent,
    ReconHistoryComponent,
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
  ],
  exports: [
    LeadGoalPaneComponent,
    LeadLIPaneComponent,
    RevenueReconcilationEditPaneComponent,
    RevenueReconcilationPaneComponent
  ],
  providers: [
    SnackbarService
  ]
})
export class CoreModule { }
