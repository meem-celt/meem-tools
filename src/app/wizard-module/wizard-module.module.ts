import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { TreeModule } from '@circlon/angular-tree-component';
import { ModalModule, BsModalRef } from 'ngx-bootstrap/modal';
import { SharedModuleModule } from './../shared-module/shared-module.module';

import { WizardComponent } from './wizard/wizard.component';
import { WizardTabComponent } from './wizard/wizard-tab/wizard-tab.component';
import { WizardSummaryPaneComponent } from './wizard/wizard-summary-pane/wizard-summary-pane.component';
import { WizardFormPaneComponent } from './wizard/wizard-form-pane/wizard-form-pane.component';
import { WizardBasicDetailsComponent } from './wizard/wizard-basic-details/wizard-basic-details.component';
import { RateDetailsComponent } from './wizard/rate-details/rate-details.component';
import { RateCardTreeComponent } from './wizard/rate-details/rate-card-tree/rate-card-tree.component';
import { RateMatrixModalComponent } from './wizard/rate-details/rate-card-tree/rate-matrix-modal/rate-matrix-modal.component';
import { WizardTargetingComponent } from './wizard/wizard-targeting/wizard-targeting.component';

@NgModule({
  declarations: [
    WizardComponent,
    WizardTabComponent,
    WizardSummaryPaneComponent,
    WizardFormPaneComponent,
    WizardBasicDetailsComponent,
    RateDetailsComponent,
    RateCardTreeComponent,
    RateMatrixModalComponent,
    WizardTargetingComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModuleModule,
    ModalModule.forRoot(),
    TreeModule
  ],
  providers: [
    BsModalRef
  ],
})
export class WizardModuleModule { }
