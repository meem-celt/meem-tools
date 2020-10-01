import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogComponent } from './dialog/dialog.component';
import { ModalModule, BsModalRef } from 'ngx-bootstrap/modal'
import { DialogBoxService } from './service/dialog.service';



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
    BsModalRef,
    DialogBoxService,
  ],
})
export class DialogBoxModule {
  static forRoot(): ModuleWithProviders<DialogBoxModule> {
    return {
      ngModule: DialogBoxModule,
      providers: [DialogBoxService]
    };
  }
}
