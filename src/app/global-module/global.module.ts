import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from 'src/app/shared-module/shared-module.module';
import { SnackbarComponent } from './snackbar/snackbar.component';

@NgModule({
  declarations: [
    SnackbarComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule
  ],
  exports: [
    SnackbarComponent
  ],
})
export class GlobalModule { }
