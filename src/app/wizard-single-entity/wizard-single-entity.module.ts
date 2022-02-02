import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WizardMainComponent } from './wizard-main/wizard-main.component';
import { CoreModule } from '../core-module/core.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { SnackbarModule } from '../snackbar/snackbar.module';
import { NgxFileDropModule } from 'ngx-file-drop';
import { ModalModule } from 'ngx-bootstrap/modal';
import { SingleEntityDeliveryDetailsFormComponent } from './single-entity-delivery-details-form/single-entity-delivery-details-form.component';
import { SingleEntityTargetingComponent } from './single-entity-targeting/single-entity-targeting.component';

@NgModule({
  declarations: [
    WizardMainComponent, 
    SingleEntityDeliveryDetailsFormComponent, 
    SingleEntityTargetingComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    SnackbarModule,
    ModalModule.forRoot(),
    NgxFileDropModule,
    CoreModule
  ],
  exports: [],
})
export class WizardSingleEntityModule { }
