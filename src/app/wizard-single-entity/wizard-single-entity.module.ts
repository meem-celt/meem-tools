import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WizardMainComponent } from './wizard-main/wizard-main.component';
import { WizardTabSingleEntityComponent } from './wizard-tab-single-entity/wizard-tab-single-entity.component';
import { CoreModule } from '../core-module/core.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { SnackbarModule } from '../snackbar/snackbar.module';
import { NgxFileDropModule } from 'ngx-file-drop';
import { ModalModule } from 'ngx-bootstrap/modal';
import { SingleEntityBasicDetailFormComponent } from './single-entity-basic-detail-form/single-entity-basic-detail-form.component';
import { SingleEntityCommonFormComponent } from './single-entity-common-form/single-entity-common-form.component';
import { SingleEntityDeliveryDetailsFormComponent } from './single-entity-delivery-details-form/single-entity-delivery-details-form.component';
import { SingleEntityTargetingComponent } from './single-entity-targeting/single-entity-targeting.component';
@NgModule({
  declarations: [WizardMainComponent, WizardTabSingleEntityComponent, SingleEntityBasicDetailFormComponent, SingleEntityCommonFormComponent, SingleEntityDeliveryDetailsFormComponent, SingleEntityTargetingComponent],
  imports: [
    CommonModule,
    SharedModuleModule,
    SnackbarModule,
    ModalModule.forRoot(),
    NgxFileDropModule,
    CoreModule
  ],
  exports: [WizardTabSingleEntityComponent],
})
export class WizardSingleEntityModule { }
