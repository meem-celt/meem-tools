import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChannelsComponent } from './channels/channels.component';
import { ChannelsRouting } from './channels.routing';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { ChannelsCardComponent } from './channels/channels-card/channels-card.component';
import { AdvertiserDetailComponent } from './channels/advertiser-detail/advertiser-detail.component';
import { RevenueGraphComponent } from '../core-module/lead-summary/revenue/revenue-graph/revenue-graph.component';
import { AdvertiserRevenueComponent } from './channels/advertiser-detail/advertiser-revenue/advertiser-revenue.component';
import { CampaignSummaryPaneComponent } from '../core-module/lead-detail/campaign-summary-pane/campaign-summary-pane.component';
import { AgencyDetailComponent } from './channels/agency-detail/agency-detail.component';
import { BrandDetailComponent } from './channels/brand-detail/brand-detail.component';
import { AgencyRevenueComponent } from './channels/agency-detail/agency-revenue/agency-revenue.component';
import { AdvertiserRevenueGraphComponent } from './channels/advertiser-detail/advertiser-revenue/advertiser-revenue-graph/advertiser-revenue-graph.component';
import { AgencyRevenueGraphComponent } from './channels/agency-detail/agency-revenue/agency-revenue-graph/agency-revenue-graph.component';
import { BrandRevenueComponent } from './channels/brand-detail/brand-revenue/brand-revenue.component';
import { BrandRevenueGraphComponent } from './channels/brand-detail/brand-revenue/brand-revenue-graph/brand-revenue-graph.component';
import { AdvertiserCampaignPaneComponent } from './channels/advertiser-detail/advertiser-campaign-pane/advertiser-campaign-pane.component';
import { FilterPipe } from '../_pipes/filter/filter.pipe';
import { AgencyCampaignPaneComponent } from './channels/agency-detail/agency-campaign-pane/agency-campaign-pane.component';
import { BrandCampaignPaneComponent } from './channels/brand-detail/brand-campaign-pane/brand-campaign-pane.component';


@NgModule({
  declarations: [
    ChannelsComponent,
    ChannelsCardComponent,
    AdvertiserDetailComponent,
    RevenueGraphComponent,
    AdvertiserRevenueComponent,
    CampaignSummaryPaneComponent,
    AgencyDetailComponent,
    BrandDetailComponent,
    AgencyRevenueComponent,
    AdvertiserRevenueGraphComponent,
    AgencyRevenueGraphComponent,
    BrandRevenueComponent,
    BrandRevenueGraphComponent,
    AdvertiserCampaignPaneComponent,
    FilterPipe,
    AgencyCampaignPaneComponent,
    BrandCampaignPaneComponent],
  imports: [
    CommonModule,
    ChannelsRouting,
    SharedModuleModule
  ]
})
export class ChannelsModule { }
