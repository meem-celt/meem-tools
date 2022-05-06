import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WizardMainComponent } from './wizard-main/wizard-main.component';
import { CoreModule } from '../core-module/core.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { NgxFileDropModule } from 'ngx-file-drop';
import { ModalModule } from 'ngx-bootstrap/modal';
import { SingleEntityDeliveryDetailsFormComponent } from './single-entity-delivery-details-form/single-entity-delivery-details-form.component';
import { SingleEntityTargetingComponent } from './single-entity-targeting/single-entity-targeting.component';
import { WizardBasicDetailsComponent } from './wizard-basic-details/wizard-basic-details.component';

@NgModule({
  declarations: [
    WizardMainComponent, 
    SingleEntityDeliveryDetailsFormComponent, 
    SingleEntityTargetingComponent,
    WizardBasicDetailsComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    ModalModule.forRoot(),
    NgxFileDropModule,
    CoreModule
  ],
  exports: [SingleEntityTargetingComponent],
})
export class WizardSingleEntityModule { }
