import { Component, ViewChild } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { DialogModel } from '../model/dialog.modal';
import { DialogBoxService } from '../service/dialog.service';

@Component({
  selector: 'dialog-box',
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.scss']
})
export class DialogComponent {
  @ViewChild('confirmDialog') confirmDialog;
  modalRef: BsModalRef;

  dialog: DialogModel;

  constructor(private dialogBoxService: DialogBoxService,
      private modalService: BsModalService) {
    this.dialogBoxService.get().subscribe(dialog => {
      console.log(dialog);
        if (dialog) {
          this.dialog = dialog;
          setTimeout(() => {
            this.modalRef = this.modalService.show(this.confirmDialog, {class: 'modal-dialog-centered modal-sm'}); 
          }, 50);
        }
    });
  }

  closeable(isClose) {
    if (isClose || isClose === undefined) {
      this.modalRef.hide();
    }
  }
}
