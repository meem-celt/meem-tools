import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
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
import { BulkRateDetailsComponent } from './bulk-item-detail/item-detail/bulk-rate-details/bulk-rate-details.component';
import { RateCardTreeComponent } from './bulk-item-detail/item-detail/bulk-rate-details/rate-card-tree/rate-card-tree.component';
import { RateMatrixModalComponent } from './bulk-item-detail/item-detail/bulk-rate-details/rate-matrix-modal/rate-matrix-modal.component';
import { BulkTargetingComponent } from './bulk-item-detail/item-detail/bulk-targeting/bulk-targeting.component';
import { TrackerPartComponent } from './bulk-item-detail/item-detail/bulk-targeting/tracker-part/tracker-part.component'
import { BulkReviewDetailFormComponent } from './bulk-review-detail/bulk-review-detail.component';
import { CoreModule } from '../core-module/core.module';
import { SnackbarModule } from '../snackbar/snackbar.module';
import { TreeModule } from '@circlon/angular-tree-component';
import { BulkGoalCreationComponent } from './bulk-goal-creation/bulk-goal-creation.component';
import { GoalDetailComponent } from './bulk-goal-creation/goal-detail/goal-detail.component';
import { GoalListingComponent } from './bulk-goal-creation/goal-listing/goal-listing.component';
import { GoalNameComponent } from './bulk-goal-creation/goal-listing/goal-name/goal-name.component';
import { GoalStatusComponent } from './bulk-goal-creation/goal-listing/goal-status/goal-status.component';
import { LineItemsComponent } from './bulk-goal-creation/line-items/line-items.component';
import { CardComponent } from './bulk-goal-creation/line-items/card/card.component';
import { NgxFileDropModule } from 'ngx-file-drop';
import { DatatableSummaryComponent } from './datatable-summary/datatable-summary.component';
import { SummaryComponent } from './datatable-summary/summary/summary.component';
import { MetaGridComponent } from './datatable-summary/meta-grid/meta-grid.component';
import { OverallLoaderComponent } from './datatable-summary/overall-loader/overall-loader.component';
import { TooltipModule } from 'ngx-bootstrap/tooltip';


@NgModule({
  declarations: [
    BulkWizardComponent,
    BulkWizardTabComponent,
    BulkBasicDetailFormComponent,
    BulkItemDetailComponent,
    ItemListComponent,
    BulkCardComponent,
    ItemDetailComponent,
    BulkRateDetailsComponent,
    RateCardTreeComponent,
    RateMatrixModalComponent,
    BulkTargetingComponent,
    TrackerPartComponent,
    BulkReviewDetailFormComponent,
    BulkGoalCreationComponent,
    GoalDetailComponent,
    GoalListingComponent,
    GoalNameComponent,
    GoalStatusComponent,
    LineItemsComponent,
    CardComponent,
    DatatableSummaryComponent,
    SummaryComponent,
    MetaGridComponent,
    OverallLoaderComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    SnackbarModule,
    ModalModule.forRoot(),
    CoreModule,
    TreeModule,
    FormsModule,
    ReactiveFormsModule,
    NgxFileDropModule,
    TooltipModule.forRoot()
  ],
  providers: [BulkWizardService],
  exports: [BulkWizardComponent],
})
export class BulkWizardModule { }