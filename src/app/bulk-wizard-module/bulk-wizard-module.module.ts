import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BulkWizardComponent } from './bulk-wizard/bulk-wizard.component';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { BulkWizardTabComponent } from './bulk-wizard-tab/bulk-wizard-tab.component';
import { ModalModule } from 'ngx-bootstrap/modal';
import { BulkWizardService } from './_service/bulk-wizard.service';
import { BulkBasicDetailFormComponent } from './bulk-basic-detail-form/bulk-basic-detail-form.component';
import { BulkItemDetailComponent } from './bulk-item-detail/bulk-item-detail.component';
import { ItemListComponent } from './bulk-item-detail/item-list/item-list.component';
import { BulkCardComponent } from './bulk-item-detail/item-list/card/card.component';
import { ItemDetailComponent } from './bulk-item-detail/item-detail/item-detail.component';
// import { GoalListingComponent } from './bulk-goal-creation/goal-listing/goal-listing.component';
import { CoreModule } from '../core-module/core.module';
import { SnackbarModule } from '../snackbar/snackbar.module';

@NgModule({
  declarations: [
    BulkWizardComponent,
    BulkWizardTabComponent,
    BulkBasicDetailFormComponent,
    BulkItemDetailComponent,
    ItemListComponent,
    BulkCardComponent,
    ItemDetailComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    SnackbarModule,
    ModalModule.forRoot(),
    CoreModule
  ],
  providers: [BulkWizardService],
  exports: [BulkWizardComponent],
})
export class BulkWizardModule { }