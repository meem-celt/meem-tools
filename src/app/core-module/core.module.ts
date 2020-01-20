import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CoreRoutingModule } from './core-routing.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { LeadSummaryComponent } from './lead-summary/lead-summary.component';

import { InfoComponent } from './lead-summary/info/info.component';
import { TodayComponent } from './lead-summary/today/today.component';
import { RevenueComponent } from './lead-summary/revenue/revenue.component';
import { ReactiveFormsComponent } from './reactive-forms/reactive-forms.component';
import { LeadDetailComponent } from './lead-detail/lead-detail.component';
import { LeadMetadataComponent } from './lead-detail/metadata/metadata.component';
import { DeliveryStatusComponent } from './lead-detail/delivery-status/delivery-status.component';
import { DictToArrayPipe } from '../_pipes/dictToArray/dict-to-array.pipe';
import { DeliveryHeaderComponent } from './lead-detail/delivery-status/delivery-header/delivery-header.component';

@NgModule({
  declarations: [
    InfoComponent,
    TodayComponent,
    RevenueComponent,
    LeadSummaryComponent,
    ReactiveFormsComponent,
    LeadDetailComponent,
    LeadMetadataComponent,
    DictToArrayPipe,
    DeliveryStatusComponent,
    DeliveryHeaderComponent
  ],
  imports: [
    CommonModule,
    CoreRoutingModule,
    SharedModuleModule
  ]
})
export class CoreModule { }
