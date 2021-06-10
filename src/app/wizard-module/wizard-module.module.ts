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
import { NgxFileDropModule } from 'ngx-file-drop';
import { GoalListingComponent } from './bulk-goal-creation/goal-listing/goal-listing.component';
import { GoalDetailComponent } from './bulk-goal-creation/goal-detail/goal-detail.component';
import { DatatableSummaryComponent } from './datatable-summary/datatable-summary.component';
import { SummaryComponent } from './datatable-summary/summary/summary.component';
import { CoreModule } from '../core-module/core.module';
import { MetaGridComponent } from './datatable-summary/meta-grid/meta-grid.component';
import { DeliveryDetailsFormComponent } from './delivery-details-form/delivery-details-form.component';
import { SnackbarModule } from '../snackbar/snackbar.module';
import { GoalStatusComponent } from './bulk-goal-creation/goal-listing/goal-status/goal-status.component';
import { TargetingComponent } from './targeting/targeting.component';
import { PopulateMetadataModalComponent } from './populate-metadata-modal/populate-metadata-modal.component';
import { GoalNameComponent } from './bulk-goal-creation/goal-listing/goal-name/goal-name.component';

@NgModule({
  declarations: [
    WizardComponent,
    WizardTabComponent,
    BasicDetailFormComponent,
    BulkGoalCreationComponent,
    LineItemsComponent,
    CardComponent,
    GoalListingComponent,
    GoalDetailComponent,
    DatatableSummaryComponent,
    SummaryComponent,
    MetaGridComponent,
    DeliveryDetailsFormComponent,
    GoalStatusComponent,
    TargetingComponent,
    PopulateMetadataModalComponent,
    GoalNameComponent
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