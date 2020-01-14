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


@NgModule({
  declarations: [
    InfoComponent,
    TodayComponent,
    RevenueComponent,
    LeadSummaryComponent,
    ReactiveFormsComponent,
    LeadDetailComponent
    
  ],
  imports: [
    CommonModule,
    CoreRoutingModule,
    SharedModuleModule
  ]
})
export class CoreModule { }
