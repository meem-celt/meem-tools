import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { CoreRoutingModule } from './core-routing.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { LeadSummaryComponent } from './lead-summary/lead-summary.component';
import { LeadDetailComponent } from './lead-detail/lead-detail.component';
import { DeliveryStatusComponent } from './lead-detail/delivery-status/delivery-status.component';
import { DeliveryCardsComponent } from './lead-detail/delivery-status/delivery-cards/delivery-cards.component';
import { LineItemDetailComponent } from './line-item-detail/line-item-detail.component';
import { GoalDetailComponent } from './goal-detail/goal-detail.component';
import { GoalDeliveryStatusComponent } from './goal-detail/goal-delivery-status/goal-delivery-status.component';
import { CampaignDetailComponent } from './campaign-detail/campaign-detail.component';
import { RevenueChartToggleComponent } from './revenue-chart-toggle/revenue-chart-toggle.component';
import { ProposalDetailComponent } from './proposal-detail/proposal-detail.component';
import { ProposalLineItemDetailComponent } from './proposal-line-item-detail/proposal-line-item-detail.component';
import { AdDetailComponent } from './ad-detail/ad-detail.component';
import { AdDeliveryStatusComponent } from './ad-detail/ad-delivery-status/ad-delivery-status.component';
import { DashboardModule } from '../dashboard-module/dashboard.module';
import { TilesComponent } from './lead-detail/delivery-status/delivery-cards/tiles/tiles.component';

@NgModule({
  declarations: [
    LeadSummaryComponent,
    LeadDetailComponent,
    DeliveryStatusComponent,
    DeliveryCardsComponent,
    LineItemDetailComponent,
    GoalDetailComponent,
    GoalDeliveryStatusComponent,
    CampaignDetailComponent,
    RevenueChartToggleComponent,
    ProposalDetailComponent,
    ProposalLineItemDetailComponent,
    AdDetailComponent,
    AdDeliveryStatusComponent,
    TilesComponent
  ],
  imports: [
    CommonModule,
    CoreRoutingModule,
    SharedModuleModule,
    ReactiveFormsModule,
    DashboardModule
  ]
})
export class CoreModule { }
