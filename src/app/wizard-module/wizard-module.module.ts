import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WizardComponent } from './wizard/wizard.component';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { WizardTabComponent } from './wizard-tab/wizard-tab.component';
import { ModalModule } from 'ngx-bootstrap/modal';
import { WizardService } from './_service/wizard.service';
import { BasicDetailFormComponent } from './basic-detail-form/basic-detail-form.component';
import { BulkGoalCreationComponent } from './bulk-goal-creation/bulk-goal-creation.component';
import { LineItemsComponent } from './bulk-goal-creation/line-items/line-items.component';
import { CardComponent } from './bulk-goal-creation/line-items/card/card.component';



@NgModule({
  declarations: [
    WizardComponent,
    WizardTabComponent,
    BasicDetailFormComponent,
    BulkGoalCreationComponent,
    LineItemsComponent,
    CardComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    ModalModule.forRoot(),

  ],
  providers: [WizardService],
  exports: [WizardComponent],
})
export class WizardModule { }
