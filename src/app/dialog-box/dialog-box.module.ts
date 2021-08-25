import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogComponent } from './dialog/dialog.component';
import { ModalModule, BsModalRef } from 'ngx-bootstrap/modal'

@NgModule({
  declarations: [DialogComponent],
  imports: [
    CommonModule,
    ModalModule.forRoot(),
  ],
  exports: [
    DialogComponent
  ],
  providers: [
    BsModalRef
  ],
})
export class DialogBoxModule {
  static forRoot(): ModuleWithProviders<DialogBoxModule> {
    return {
      ngModule: DialogBoxModule,
      providers: []
    };
  }
}
