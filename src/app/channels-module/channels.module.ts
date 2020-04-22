import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChannelsComponent } from './channels/channels.component';
import { ChannelsRouting } from './channels.routing';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { ChannelsCardComponent } from './channels/channels-card/channels-card.component';
import { AdvertiserDetailComponent } from './channels/advertiser-detail/advertiser-detail.component';
import { RevenueComponent } from '../core-module/lead-summary/revenue/revenue.component';
import { RevenueGraphComponent } from '../core-module/lead-summary/revenue/revenue-graph/revenue-graph.component';
import { CoreModule } from '../core-module/core.module';
import { AdvertiserRevenueComponent } from './channels/advertiser-detail/advertiser-revenue/advertiser-revenue.component';
import { AdvertiserRevenueGraphComponent } from './channels/advertiser-detail/advertiser-revenue/advertiser-revenue-graph/advertiser-revenue-graph.component';



@NgModule({
  declarations: [ChannelsComponent, ChannelsCardComponent, AdvertiserDetailComponent,RevenueComponent,RevenueGraphComponent, AdvertiserRevenueComponent, AdvertiserRevenueGraphComponent],
  imports: [
    CommonModule,
    ChannelsRouting,
    SharedModuleModule,
  ]
})
export class ChannelsModule { }
