import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RevenueReconciliationRoutingModule } from './revenue-reconciliation-routing.module';
import { RevenueReconWrapperComponent } from './revenue-recon-wrapper/revenue-recon-wrapper.component';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { RevenueReconWidget } from './revenue-recon-widget/revenue-recon-widget.component';
import { DashboardModule } from '../dashboard-module/dashboard.module';


@NgModule({
  declarations: [RevenueReconWidget,
    RevenueReconWrapperComponent],
  imports: [
    CommonModule,
    RevenueReconciliationRoutingModule,
    SharedModuleModule,
    DashboardModule
  ]
})
export class RevenueReconciliationModule { }
