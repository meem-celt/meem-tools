import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChannelsComponent } from './channels/channels.component';
import { ChannelsRouting } from './channels.routing';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { ChannelsCardComponent } from './channels/channels-card/channels-card.component';
import { AdvertiserDetailComponent } from './advertiser-detail/advertiser-detail.component';
import { AgencyDetailComponent } from './agency-detail/agency-detail.component';
import { BrandDetailComponent } from './brand-detail/brand-detail.component';
import { ChannelsCampaignSummaryPaneComponent } from './channels/channels-campaign-summary-pane/channels-campaign-summary-pane.component';
import { ChannelsRevenueGraphComponent } from './channels/channels-revenue-graph/channels-revenue-graph.component';
import { ChannelsRevenueComponent } from './channels/channels-revenue/channels-revenue.component';

@NgModule({
  declarations: [
    ChannelsComponent,
    ChannelsCardComponent,
    AdvertiserDetailComponent,
    AgencyDetailComponent,
    BrandDetailComponent,
    ChannelsCampaignSummaryPaneComponent,
    ChannelsRevenueGraphComponent,
    ChannelsRevenueComponent
  ],
  imports: [
    CommonModule,
    ChannelsRouting,
    SharedModuleModule
  ]
})
export class ChannelsModule { }
