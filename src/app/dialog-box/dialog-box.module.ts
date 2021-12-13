import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogComponent } from './dialog/dialog.component';
import { SharedModuleModule } from '../shared-module/shared-module.module';

@NgModule({
  declarations: [DialogComponent],
  imports: [
    CommonModule,
    SharedModuleModule
  ],
  exports: [
    DialogComponent
  ]
})
export class DialogBoxModule {
  static forRoot(): ModuleWithProviders<DialogBoxModule> {
    return {
      ngModule: DialogBoxModule,
      providers: []
    };
  }
}
