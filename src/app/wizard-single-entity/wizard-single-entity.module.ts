import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WizardMainComponent } from './wizard-main/wizard-main.component';
import { WizardTabSingleEntityComponent } from './wizard-tab-single-entity/wizard-tab-single-entity.component';
import { CoreModule } from '../core-module/core.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { SnackbarModule } from '../snackbar/snackbar.module';
import { NgxFileDropModule } from 'ngx-file-drop';
import { ModalModule } from 'ngx-bootstrap/modal';
import { SingleEntityDeliveryDetailsFormComponent } from './single-entity-delivery-details-form/single-entity-delivery-details-form.component';
import { SingleEntityTargetingComponent } from './single-entity-targeting/single-entity-targeting.component';
import { WizardModule } from '../wizard-module/wizard-module.module';
@NgModule({
  declarations: [WizardMainComponent, WizardTabSingleEntityComponent, SingleEntityDeliveryDetailsFormComponent, SingleEntityTargetingComponent],
  imports: [
    CommonModule,
    SharedModuleModule,
    SnackbarModule,
    ModalModule.forRoot(),
    NgxFileDropModule,
    CoreModule,
    WizardModule
  ],
  exports: [WizardTabSingleEntityComponent],
})
export class WizardSingleEntityModule { }
