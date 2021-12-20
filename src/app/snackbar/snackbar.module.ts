import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SnackbarComponent } from './snackbar/snackbar.component';

@NgModule({
  imports: [CommonModule],
  declarations: [SnackbarComponent],
  exports: [SnackbarComponent],
  providers: []
})
export class SnackbarModule {
  static forRoot(): ModuleWithProviders<SnackbarModule> {
    return {
      ngModule: SnackbarModule,
      providers: []
    };
  }
}
