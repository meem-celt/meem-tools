import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { ReactiveFormsModule } from '@angular/forms';

// module local components
import { SidePaneComponent } from './side-pane/side-pane.component';
import { SnackbarModule } from '../snackbar/snackbar.module';
import { SnackbarService } from '../snackbar/service/snackbar.service';


@NgModule({
  declarations: [SidePaneComponent],
  imports: [
    CommonModule,
    SharedModuleModule,
    ReactiveFormsModule,
    SnackbarModule
  ],
  exports: [
    SidePaneComponent
  ],
  providers: [
    SnackbarService
  ]
})
export class CommonPaneModule { }
