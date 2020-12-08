import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { DashboardRoutingModule } from '../dashboard-module/dashboard-routing.module';
import { ChartistModule } from 'ng-chartist';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RevenueDrillDownRoutingModule } from './revenue-drill-down-routing.module';
import { CoreModule } from '../core-module/core.module';
import { SnackbarService } from '../snackbar/service/snackbar.service';
import { SnackbarModule } from '../snackbar/snackbar.module';
import { RevenueDrillDownComponent } from './revenue-drill-down/revenue-drill-down.component';
import { RevenueDrilldownSummaryComponent } from './revenue-drill-down/revenue-drilldown-summary/revenue-drilldown-summary.component';
import { RevenueFiltersComponent } from './revenue-drill-down/revenue-filters/revenue-filters.component';
import { SelectOrgComponent } from './revenue-drill-down/revenue-filters/select-org/select-org.component';
import { RevenueReconciledComponent } from './revenue-drill-down/revenue-reconciled/revenue-reconciled.component';
import { FieldFocusDirective } from '../shared-module/_directive/field-focus.directive';

@NgModule({
  declarations: [RevenueDrillDownComponent, RevenueDrilldownSummaryComponent, RevenueFiltersComponent, SelectOrgComponent, RevenueReconciledComponent],
  imports: [
    CommonModule,
    RevenueDrillDownRoutingModule,
    SharedModuleModule,
    DashboardRoutingModule,
    ChartistModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    CoreModule,
    SnackbarModule,
    SharedModuleModule
  ],
  providers: [
    SnackbarService
  ]
})
export class RevenueDrillDownModule { }