import { Component, ViewChild } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'dialog-box',
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.scss']
})
export class DialogComponent {
  @ViewChild('confirmDialog') confirmDialog;
  modalRef: BsModalRef;
  dialog;
  isSubmit = false;
  submit = 0;
  param: any;
  form: FormGroup;
  paramAction: any;
  formConfig: any;

  constructor(private dataShareService: DataShareService, private modalService: BsModalService) {
    this.dataShareService.getDialogBoxState().subscribe(dialog => {
      if (dialog) {
        if (dialog == 'close') {
          if (this.modalRef) {
            this.modalRef.hide();
          }
        } else {
          this.dialog = dialog;
          this.isSubmit = false;
          setTimeout(() => {
            if(dialog['isBackdropDisabled']) {
              this.modalRef = this.modalService.show(this.confirmDialog, { id: 22, class: 'modal-dialog-centered modal-md',  backdrop  : 'static', keyboard  : false},); 
            } else {
              this.modalRef = this.modalService.show(this.confirmDialog, { id: 22, class: 'modal-dialog-centered modal-md'}); 
            }
          }, 50);
        }
      }
    });
  }

  closeable(isClose) {
    if (isClose || isClose === undefined) {
      this.modalRef.hide();
    } else {
      this.isSubmit = true;
    }
  }

  actionClick(action) {
    this.closeable(action.closeable);

    if (action.param) {
      this.submit++;
      this.paramAction = action;
    } else {
      action.onClick();
    }
  }

  submitForm(event) {
    let data = this.param;
    if (!data) {
      data = {};
    }
    Object.assign(data, event);
    this.param = data;
    this.paramAction.onClick(this.param, this.formConfig);
  }

  formConfigListener(event) {
    if (!this.formConfig) {
      this.formConfig = event;
    }
  }
}
