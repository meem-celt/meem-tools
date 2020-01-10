import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { CoreRoutingModule } from './core-routing.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { LeadSummaryComponent } from './lead-summary/lead-summary.component';

import { InfoComponent } from './lead-summary/info/info.component';
import { TodayComponent } from './lead-summary/today/today.component';
import { RevenueComponent } from './lead-summary/revenue/revenue.component';
import { ReactiveFormsComponent } from './reactive-forms/reactive-forms.component';


@NgModule({
  declarations: [
    InfoComponent,
    TodayComponent,
    RevenueComponent,
    LeadSummaryComponent,
    ReactiveFormsComponent
  ],
  imports: [
    CommonModule,
    CoreRoutingModule,
    SharedModuleModule,
    ReactiveFormsModule,
  ]
})
export class CoreModule { }
