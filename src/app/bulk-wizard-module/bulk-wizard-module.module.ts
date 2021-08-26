import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WizardComponent } from './bulk-wizard/bulk-wizard.component';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { WizardTabComponent } from './bulk-wizard-tab/bulk-wizard-tab.component';
import { ModalModule } from 'ngx-bootstrap/modal';
import { WizardService } from './_service/bulk-wizard.service';
import { BasicDetailFormComponent } from './bulk-basic-detail-form/bulk-basic-detail-form.component';
import { NgxFileDropModule } from 'ngx-file-drop';
import { CoreModule } from '../core-module/core.module';
import { SnackbarModule } from '../snackbar/snackbar.module';

@NgModule({
  declarations: [
    WizardComponent,
    WizardTabComponent,
    BasicDetailFormComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    SnackbarModule,
    ModalModule.forRoot(),
    NgxFileDropModule,
    CoreModule
  ],
  providers: [WizardService],
  exports: [WizardComponent],
})
export class WizardModule { }