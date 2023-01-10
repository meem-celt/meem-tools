import { Component, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UntypedFormGroup } from '@angular/forms';
import { UtilsService } from 'src/app/_services/utils.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'dialog-box',
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.scss']
})
export class DialogComponent implements OnInit, OnDestroy {
  @ViewChild('confirmDialog') confirmDialog;
  dialog: any;
  isSubmit = false;
  submit = 0;
  form: UntypedFormGroup;
  formConfig: any;
  submitFunction: any;
  formValid: boolean;
  enableMessage: boolean = false;
  enableIcon: boolean = false;
  dialogSubcription: Subscription;
  initialLoad = false;
  column: boolean = false;
  isFormActive = true;
  currentFormConfig;

  // Mixpanel
  activityStartTime = 0;

  constructor(
    private mixpanelService: MixpanelService,
    private dataShareService: DataShareService,
    private modalService: BsModalService,
    private utilService: UtilsService,
    private router: Router,
    private api: ApiService
  ) { }

  ngOnInit(): void {
    this.dialogSubcription = this.dataShareService.getDialogBoxState().subscribe(dialog => {
      if (dialog) {
        if (dialog == 'close') {
          if (document.getElementsByClassName('modal-popup')?.length) {
            this.closeAndDestroy();
          }
        } else {
          this.activityStartTime = new Date().getTime();
          this.dialog = dialog;
          this.isSubmit = false;
          this.initialLoad = true;
          let dialogOptions = { id: 101, class: 'modal-popup modal-dialog-centered modal-md' };
          if (this.dialog?.isBackdropDisabled) {
            dialogOptions = Object.assign({}, dialogOptions, { backdrop: 'static', keyboard: false });
          }
          this.modalService.show(this.confirmDialog, dialogOptions);
          this.isFormActive = typeof (this.dialog?.formExternalData?.['is_active']) === 'boolean' ? this.dialog.formExternalData['is_active'] : true;
          document.getElementsByClassName('modal-popup')[0].parentElement.style.zIndex = '1055';
          if (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling.className.includes('modal-backdrop')) {
            (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling as HTMLElement).style.zIndex = '1054';
          } else {
            (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling.previousElementSibling as HTMLElement).style.zIndex = '1054';
          }
          document.getElementsByClassName('modal-popup')[0].parentElement.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
          document.getElementsByClassName('modal-popup')[0].parentElement.style.zIndex = '1056';
        }
      }
    });
  }

  closeable(isClose) {
    if (isClose || isClose === undefined) {
      this.closeAndDestroy();
    } else {
      this.isSubmit = true;
    }
  }

  actionClick(action) {
    if (!this.formValid && action.submit) {
      this.submit++;
      return;
    }
    this.closeable(action.closeable);

    if (action.submit) {
      this.submit++;
      if (typeof action.onClick === 'function') {
        this.submitFunction = action.onClick;
      }
    } else if (typeof action.onClick === 'function') {
      action.onClick();
    }
  }

  submitForm(event) {
    if (this.submitFunction) {
      this.dialog?.isFormActiveToggle ? event['is_active'] = this.isFormActive : '';
      this.submitFunction(event);
    } else {
      let url = this.formConfig.url.includes('{0}') ? this.formConfig.url.replace('{0}', this.dialog.id) : (this.formConfig.url + this.dialog.id);
      let param = event;

      if (this.formConfig.meta['customParamFunction']) {
        param = this[this.formConfig.meta['customParamFunction']](param);
      }

      this.api.postBaseURL(url, param).subscribe({
        next: result => {
          this.mixpanelWidgetEvent(true, 'NA', result.id);
          this.utilService.setToast(this.formConfig.success_snackbar.message);
          this.dataShareService.setPageReload(true);
          this.closeAndDestroy();
          if (this.formConfig.meta['redirectionUrl']) {
            this.router.navigate([this.formConfig.meta['redirectionUrl'], result.id]);
          }
        }, error: error => {
          this.mixpanelWidgetEvent(false, error.toString(), '');
          this.utilService.setToast(this.formConfig.error_snackbar.message);
          this.closeAndDestroy();
        }
      });
    }
  }

  formConfigListener(event) {
    if (!this.formConfig) {
      this.formConfig = event;
      this.dialog.title = event.title ? event.title : this.dialog.title;
      if (this.formConfig.hasOwnProperty('meta') && this.formConfig['meta'] && this.formConfig['meta'].hasOwnProperty('dialog')) {
        this.enableIcon = this.formConfig['meta']['dialog'].hasOwnProperty('icon')?this.formConfig['meta']['dialog']['icon']:false;
        this.enableMessage = this.formConfig['meta']['dialog'].hasOwnProperty('message')?this.formConfig['meta']['dialog']['message']:false;
        this.column = this.formConfig['meta']['dialog'].hasOwnProperty('column')?this.formConfig['meta']['dialog']['column']:false;
        this.formConfig['meta']?.['width'] && (document.getElementsByClassName('modal-content')[0] as HTMLElement).style ? (document.getElementsByClassName('modal-content')[0] as HTMLElement).style.width = this.formConfig['meta']['width'] : '';
      }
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

  closeAndDestroy() {
    if ((document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling as HTMLElement).className.includes('modal-backdrop')) {
      (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling as HTMLElement).style.removeProperty('z-index');
    } else {
      (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling.previousElementSibling as HTMLElement).style.removeProperty('z-index');
    }
    this.modalService.hide(101);
    this.formConfig = null;
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(success: boolean, error: string, id: string) {
    let title = this.dialog.title ? this.dialog.title.replace('Create ', '').replace('Edit ', '').replace('Duplicate ', '') : '';
    let timeTaken = new Date().getTime() - this.activityStartTime;
    this.mixpanelService.sidePaneEvent(title, 'Duplicate', success, error, id, timeTaken);
  }

  getCurrentFormGroup($event) {
    setTimeout(() => {
      this.dataShareService.toggleDialogForm($event);
    }, 500);
  }

  ngOnDestroy(): void {
    this.dialogSubcription.unsubscribe();
  }
}
