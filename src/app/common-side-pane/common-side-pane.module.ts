import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedModuleModule } from 'src/app/shared-module/shared-module.module';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { AccordionModule } from 'ngx-bootstrap/accordion';

import { CommonSidePaneComponent } from './common-side-pane/common-side-pane.component';
import { RevenueReconcilationPaneComponent } from '../common-side-pane/revenue-reconcilation-pane/revenue-reconcilation-pane.component';
import { RevenueReconComponent } from '../common-side-pane/revenue-reconcilation-pane/revenue-recon/revenue-recon.component';
import { RevenueReconInfoComponent } from '../common-side-pane/revenue-reconcilation-pane/revenue-recon/revenue-recon-info/revenue-recon-info.component';
import { ReconHistoryComponent } from '../common-side-pane/revenue-reconcilation-pane/recon-history/recon-history.component';
import { RevenueReconGoalLevelComponent } from './revenue-reconcilation-pane/revenue-recon/revenue-recon-goal-level/revenue-recon-goal-level.component';


@NgModule({
  declarations: [CommonSidePaneComponent,
    RevenueReconGoalLevelComponent,
    RevenueReconcilationPaneComponent,
    RevenueReconComponent,
    RevenueReconInfoComponent,
    ReconHistoryComponent],
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModuleModule,
    TooltipModule.forRoot(),
    AccordionModule.forRoot()
  ],
  exports: [CommonSidePaneComponent,
    RevenueReconcilationPaneComponent]
})
export class CommonSidePaneModule { }
