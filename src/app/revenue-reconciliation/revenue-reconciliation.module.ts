import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RevenueReconciliationRoutingModule } from './revenue-reconciliation-routing.module';
import { MetadataComponent } from './metadata/metadata.component';
import { RevenueReconciliationComponent } from './revenue-reconciliation/revenue-reconciliation.component';
import { SharedModuleModule } from '../shared-module/shared-module.module';


@NgModule({
  declarations: [MetadataComponent,
    RevenueReconciliationComponent],
  imports: [
    CommonModule,
    RevenueReconciliationRoutingModule,
    SharedModuleModule
  ]
})
export class RevenueReconciliationModule { }
