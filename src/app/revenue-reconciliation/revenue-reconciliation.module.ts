import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GridsterComponent, GridsterItemComponent } from 'angular-gridster2';
import { RevenueReconciliationRoutingModule } from './revenue-reconciliation-routing.module';
import { RevenueReconWrapperComponent } from './revenue-recon-wrapper/revenue-recon-wrapper.component';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { DashboardModule } from '../dashboard-module/dashboard.module';

@NgModule({
  declarations: [
    RevenueReconWrapperComponent
  ],
  imports: [
    CommonModule,
    RevenueReconciliationRoutingModule,
    GridsterComponent,
    GridsterItemComponent,
    SharedModuleModule,
    DashboardModule
  ]
})
export class RevenueReconciliationModule { }
