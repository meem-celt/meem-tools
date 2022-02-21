import { Component, SimpleChanges, ViewChild } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FormGroup } from '@angular/forms';
import { UtilsService } from 'src/app/_services/utils.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { FieldControlService } from '../shared-module/custom-forms/_service/field-control.service';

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
  form: FormGroup;
  formConfig: any;
  enableComments:boolean = false;
  comment: string;
  // Mixpanel
  activityStartTime = 0;
  field: any;
  constructor(
    private mixpanelService: MixpanelService,
    private dataShareService: DataShareService, 
    private modalService: BsModalService, 
    private utilService: UtilsService,
    private router: Router,
    private api: ApiService
  ) {
    this.dataShareService.getDialogBoxState().subscribe(dialog => {
      if (dialog) {
        if (dialog == 'close') {
          if (this.modalRef) {
            this.modalRef.hide();
          }
        } else {
          this.enableComments = dialog['enableComments'] ? true : false;
          if(this.enableComments){
            this.field = dialog['enableComments']['field'];
            this.form = dialog['enableComments']['form'];
            this.onChanges();
          }
          this.activityStartTime = new Date().getTime();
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

  onChanges(): void {
    this.form.valueChanges.subscribe(val => {
     this.comment = val;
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

    if (action.submit) {
      this.submit++;
    } else if (typeof action.onClick === 'function') {
      this.enableComments?action.onClick(this.comment):action.onClick();
    }
  }

  submitForm(event) {
    let url = this.formConfig.url.includes('{0}') ? this.formConfig.url.replace('{0}', this.dialog.id) : (this.formConfig.url + this.dialog.id);
    let param = event;

    if (this.formConfig.meta['customParamFunction']) {
      param = this[this.formConfig.meta['customParamFunction']](param);
    }
    
    this.api.postBaseURL(url, param).subscribe(result => {
      this.mixpanelWidgetEvent(true, 'NA', result.id);
      this.modalRef.hide();
      this.utilService.setToast(this.formConfig.success_snackbar.message, 'success');

      if (this.formConfig.meta['redirectionUrl']) {
        this.router.navigate([this.formConfig.meta['redirectionUrl'], result.id]);
      }
    }, error => {
      this.mixpanelWidgetEvent(false, error.toString(), '');
      this.modalRef.hide();
      this.utilService.setToast(this.formConfig.error_snackbar.message, 'error');
    });
  }

  formConfigListener(event) {
    if (!this.formConfig) {
      this.formConfig = event;
      this.dialog.title = event.title;
    }
  }

  duplicateLead(param) {
    let copy_depth = 0;

    if (param && param.hasOwnProperty('targeting')) {
      if (param['targeting']) {
        copy_depth = 2;
      } else {
        copy_depth = 1;
      }
    }

    return { copy_depth: copy_depth };
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(success: boolean, error: string, id: string) {
    let title = this.dialog.title.replace('Create ', '').replace('Edit ', '').replace('Duplicate ', '');
    let timeTaken = new Date().getTime() - this.activityStartTime;
    this.mixpanelService.sidePaneEvent(title, 'Create', success, error, id, timeTaken);
  }
}
