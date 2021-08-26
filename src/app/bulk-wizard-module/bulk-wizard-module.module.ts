import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BulkWizardComponent } from './bulk-wizard/bulk-wizard.component';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { BulkWizardTabComponent } from './bulk-wizard-tab/bulk-wizard-tab.component';
import { ModalModule } from 'ngx-bootstrap/modal';
import { BulkWizardService } from './_service/bulk-wizard.service';
import { BulkBasicDetailFormComponent } from './bulk-basic-detail-form/bulk-basic-detail-form.component';
import { NgxFileDropModule } from 'ngx-file-drop';
import { CoreModule } from '../core-module/core.module';
import { SnackbarModule } from '../snackbar/snackbar.module';

@NgModule({
  declarations: [
    BulkWizardComponent,
    BulkWizardTabComponent,
    BulkBasicDetailFormComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    SnackbarModule,
    ModalModule.forRoot(),
    NgxFileDropModule,
    CoreModule
  ],
  providers: [BulkWizardService],
  exports: [BulkWizardComponent],
})
export class BulkWizardModule { }