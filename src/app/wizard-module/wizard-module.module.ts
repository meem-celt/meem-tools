import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { TreeModule } from '@circlon/angular-tree-component';
import { NgxFileDropModule } from 'ngx-file-drop';
import { ModalModule, BsModalRef } from 'ngx-bootstrap/modal';
import { SharedModuleModule } from './../shared-module/shared-module.module';

import { WizardComponent } from './wizard/wizard.component';
import { WizardTabsComponent } from './wizard/wizard-tabs/wizard-tabs.component';
import { WizardBasicDetailsComponent } from './wizard/wizard-basic-details/wizard-basic-details.component';
import { WizardRateDetailsComponent } from './wizard/wizard-rate-details/wizard-rate-details.component';
import { RateCardTreeComponent } from './wizard/wizard-rate-details/rate-card-tree/rate-card-tree.component';
import { RateMatrixModalComponent } from './wizard/wizard-rate-details/rate-card-tree/rate-matrix-modal/rate-matrix-modal.component';
import { WizardTargetingComponent } from './wizard/wizard-targeting/wizard-targeting.component';
import { SimpleBulkOperationComponent } from './wizard/simple-bulk-operation/simple-bulk-operation.component';

import { BulkWizardComponent } from './bulk-wizard/bulk-wizard.component';
import { BulkGoalCreationComponent } from './bulk-wizard/bulk-goal-creation/bulk-goal-creation.component';
import { GoalDetailComponent } from './bulk-wizard/bulk-goal-creation/goal-detail/goal-detail.component';
import { GoalListingComponent } from './bulk-wizard/bulk-goal-creation/goal-listing/goal-listing.component';
import { GoalNameComponent } from './bulk-wizard/bulk-goal-creation/goal-listing/goal-name/goal-name.component';
import { GoalStatusComponent } from './bulk-wizard/bulk-goal-creation/goal-listing/goal-status/goal-status.component';
import { LineItemsComponent } from './bulk-wizard/bulk-goal-creation/line-items/line-items.component';
import { CardComponent } from './bulk-wizard/bulk-goal-creation/line-items/card/card.component';
import { DatatableSummaryComponent } from './bulk-wizard/datatable-summary/datatable-summary.component';
import { SummaryComponent } from './bulk-wizard/datatable-summary/summary/summary.component';
import { OverallLoaderComponent } from './bulk-wizard/datatable-summary/overall-loader/overall-loader.component';

import { WizardService } from './_service/wizard.service';
import { BulkWizardService } from './_service/bulk-wizard.service';
import { SimpleBulkOperationMultipleTabsComponent } from './wizard/simple-bulk-operation-multiple-tabs/simple-bulk-operation-multiple-tabs/simple-bulk-operation-multiple-tabs.component';

@NgModule({
  declarations: [
    WizardComponent,
    WizardTabsComponent,
    WizardBasicDetailsComponent,
    WizardRateDetailsComponent,
    RateCardTreeComponent,
    RateMatrixModalComponent,
    WizardTargetingComponent,
    BulkWizardComponent,
    BulkGoalCreationComponent,
    GoalDetailComponent,
    GoalListingComponent,
    GoalNameComponent,
    GoalStatusComponent,
    LineItemsComponent,
    CardComponent,
    DatatableSummaryComponent,
    SummaryComponent,
    OverallLoaderComponent,
    SimpleBulkOperationComponent,
    SimpleBulkOperationMultipleTabsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModuleModule,
    ModalModule.forRoot(),
    TreeModule,
    NgxFileDropModule
  ],
  providers: [
    BsModalRef,
    BulkWizardService,
    WizardService
  ],
})
export class WizardModule { }
