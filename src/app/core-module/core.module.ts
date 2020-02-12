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
import { LineitemTargetingComponent } from './lead-detail/lead-li-pane/lineitem-targeting/lineitem-targeting.component';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { LineItemDetailComponent } from './line-item-detail/line-item-detail.component';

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
    LineitemTargetingComponent,
    LineItemDetailComponent,
  ],
  imports: [
    CommonModule,
    CoreRoutingModule,
    SharedModuleModule,
    ReactiveFormsModule,
    AccordionModule.forRoot(),
  ]
})
export class CoreModule { }
