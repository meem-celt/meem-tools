import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SnackbarComponent } from './snackbar/snackbar.component';
import { SnackbarService } from './service/snackbar.service';



@NgModule({
  imports: [CommonModule],
  declarations: [SnackbarComponent],
  exports: [SnackbarComponent],
  providers: [SnackbarService]
})
export class SnackbarModule {
  static forRoot(): ModuleWithProviders {
    return {
      ngModule: SnackbarModule,
      providers: [SnackbarService]
    };
  }
}
