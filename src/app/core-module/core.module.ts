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
import { FilterPipe } from '../_pipes/filter/filter.pipe';
import { RevenueGraphComponent } from './lead-summary/revenue/revenue-graph/revenue-graph.component';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { GoalDetailComponent } from './goal-detail/goal-detail.component';
import { GoalMetadataComponent } from './goal-detail/goal-metadata/goal-metadata.component';
import { GoalDeliveryStatusComponent } from './goal-detail/goal-delivery-status/goal-delivery-status.component';
import { GoalSummaryComponent } from './goal-detail/goal-summary/goal-summary.component';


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
    FilterPipe,
    RevenueGraphComponent,
    GoalDetailComponent,
    GoalMetadataComponent,
    GoalDeliveryStatusComponent,
    GoalSummaryComponent
  ],
  imports: [
    CommonModule,
    CoreRoutingModule,
    SharedModuleModule,
    ReactiveFormsModule,
    AccordionModule.forRoot(),
    TabsModule.forRoot(),
    TooltipModule.forRoot(),
  ]
})
export class CoreModule { }
