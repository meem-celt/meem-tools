import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges, Output, EventEmitter, ElementRef } from '@angular/core';
import { UntypedFormGroup, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { SnackBarMessage } from 'src/app/_models/snackbar';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-form-pane',
  templateUrl: './form-pane.component.html',
  styleUrls: ['./form-pane.component.scss']
})
export class FormPaneComponent implements OnInit {
  @Output() closePane = new EventEmitter<boolean>();
  @Input() data: any;
  formName: string;
  id: number;
  name: string;
  parentEntityId: string;
  isConfigDisabled: Boolean;
  errorMessage: string;
  title: string = "";
  subTitle;
  initialLoad = false;
  loader = false;
  isFormReset = false;
  formSubmitUrl: string;
  isRestrictToOne: boolean = false;
  restrictMsg: string;
  fields: any[] = [];
  form: UntypedFormGroup;
  isSave = false;
  isUpdate = false;
  formMeta = {};
  addMore: string = "";
  successSnackbarMessage?: SnackBarMessage;
  errorSnackbarMessage?: SnackBarMessage;
  isSavePressed: boolean;
  previousValues: {} = {};
  currentValues: {} = {};
  disabled = false;
  fieldsData;
  customFields;
  addFieldsBasedOnValues;
  hasUploadComponent: boolean = false;
  uploadFormGroup: string = '';
  hasAdditionalFields = false;
  isAnotherTab = false;
  parentEntityData = [];
  tabs = [];
  tab: number = 0;
  isAnotherButton = false;
  customSubmitButtonName: string = '';
  buttonTitle;
  editEntityName;
  saved = false;
  permission: string;
  dynamicErrorMsg: Boolean = false;
  formValid = true;
  index: any;
  errorField: string;
  uploadError: string;
  uploadDocumentRequiredFields = {};
  resetVal = 0;
  submit=0;
  expandSidePane: Boolean = false;
  // Mixpanel
  activityStartTime = 0;

  constructor(private dataShare: DataShareService,
    private router: Router,
    private fieldCS: FieldControlService,
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private mixpanelService: MixpanelService,
    private utilService: UtilsService) {
      this.dataShare.getDocumentUploadIndex().subscribe(index => {
        this.index = index;
      });
    }

  ngOnInit() {
    if (this.data?.data) {
      this.formName = this.data.data['key'];
      this.id = this.data.data['id'];
      this.name = this.data.data['name'];
      this.isConfigDisabled = this.data.data['isConfigDisabled'];
      this.errorMessage = this.data.data['errorMessage'];
    }
    this.form = this.fieldCS.toFormGroup([]);
    this.initialLoad = false;
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 85 });
    this.loader = false;
    this.formName = this.formName;
    this.activityStartTime = new Date().getTime();
    this.dataShare.getPermission().subscribe(permission => {
      permission ? this.permission = permission : '';
      if (permission == 'view') {
        this.isConfigDisabled = this.dynamicErrorMsg = true;
        this.errorMessage = "You don't have permission to edit this ";
      }
    });
  }

  checkForRestrictions() {
    if (this.isRestrictToOne && this.form.value.hasOwnProperty('object_id') && this.form.value['object_id'] && this.form.value['object_id']['id']) {
      this.api.getTicket('count', { object_id: this.form.value['object_id']['id'] }).subscribe(res => {
        if (res > 0) {
          this.utilService.setToast(this.restrictMsg + ' ' + this.form.value['content_type']['name'], 'error');
        } else {
          this.submit+=1;
        }
      })
    } else {
      this.submit+=1;
    }
  }
  
  loadForm(formData) {
    formData.forEach(fields => {
      if (!this.initialLoad) {
        this.initialLoad = true;
        this.loader = true;
        this.dataShare.setLoaderState({ loading: false });
        this.title = fields.title;
      }
      if (fields.isMainForm) {
        this.formSubmitUrl = fields.url;
        this.isSave = fields.isSave;
        this.isUpdate = fields.isUpdate;
        this.formMeta = fields.meta;
        this.successSnackbarMessage = fields.success_snackbar;
        this.errorSnackbarMessage = fields.error_snackbar;
      }
      
      // Check if edit
      if (this.formSubmitUrl && this.id && !this.isFormReset) {
        fields['fields'] = fields['fields'].filter(field => field['metaData'] && !field['metaData']['hiddenOnEdit']);
      }

      if (fields.meta && fields.meta.hasOwnProperty('isRestrictToOne') && fields.meta['isRestrictToOne']) {
        this.isRestrictToOne = fields.meta['isRestrictToOne'];
        this.restrictMsg = fields.meta['restrictMsg']
      }

      if (fields.meta && fields.meta['isAnotherTab']) {
        this.isAnotherTab = true;
        fields.meta['tabs'].forEach(tab=>{
          this.tabs.push(tab.name);
        })
        if (this.isUpdate) {
          if (fields.meta['setTitle'] && fields.meta['getTitleUrl']) {
            this.api.getBaseURL(fields.meta['getTitleUrl'] + this.id + '/?fields=id,name').subscribe(res => {
              if (res && res['name']) {
                this.editEntityName = res.name;
              }
            },(error) => {
              this.utilService.setErrors(error);
            });
          }
        }
      }
      if (fields.meta && fields.meta['isAnotherButton']) {
        this.isAnotherButton = true;
        this.buttonTitle = fields.meta['buttonTitle'];
      }
      if (fields.meta && fields.meta['customSubmitButtonName']) {
       this.customSubmitButtonName = fields.meta['customSubmitButtonName'];
      }
    });
    if (formData.length > 0 && formData[0]?.meta) {
      this.hasUploadComponent = formData[0]?.meta?.hasUploadComponent ? true : false;
    }
    if(formData.length > 0 && formData[0]?.meta?.uploadDocumntRequiredFields){
      this.uploadDocumentRequiredFields = formData[0]['meta']['uploadDocumntRequiredFields'];
      let result = formData[0]['fields'].find( ({ key }) => key === 'documents' );
      this.uploadError = result.errorLabel;
    } else {
      this.uploadDocumentRequiredFields = {};
      this.uploadError = '';
    }
  }

  changeTab(tab){
    this.tab = tab;
  }
  
  closeNav(id = null) {
    let noRedirection = false;
    if (this.formMeta && this.formMeta.hasOwnProperty('noRedirectUrlCheck')) {
      this.formMeta['noRedirectUrlCheck'].forEach(ele => {
        this.router.url.includes(ele) ? noRedirection = true : '';
      });
    }
    if (this.id) {
      if (this.isSavePressed) {
        let data = {};
        if (this.formMeta) {
          data = { 'redirectUrl': this.formMeta['redirectUrl'], 'navigateId': this.id, queryParams: this.formMeta['queryParams'] };
        }
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': false, ...data });
      }

      this.dataShare.setLoaderState({ loading: false });
      this.closePane.emit(false);
      // Reload the page.
      this.dataShare.setPageReload(true);
      this.dataShare.setCommonMetaReload(true);
      this.id = null;
    } else {
      if (this.hasUploadComponent) {
        if (this.isSavePressed && this.saved) {
          if (noRedirection) {
            this.formMeta['reloadTab'] ? this.dataShare.setTabReload(this.formMeta['reloadTab']) : '';
            this.dataShare.setLoaderState({ loading: false });
          } else if (this.formMeta && this.formMeta['redirectUrl']) {
            this.dataShare.setUploadDocsAfterCreate({ 'navigationUrl': this.formMeta['redirectUrl'], 'navigateId': id, 'noRedirection': noRedirection });
          } else {
            this.dataShare.setUploadDocsAfterCreate({ 'activeURL': this.router.url, 'navigateId': id });
          }
        } else {
          this.dataShare.setLoaderState({ loading: false });
          this.closePane.emit(false);
        }
      } else {
        if (this.isSavePressed) {
          let data = {};
          if (this.formMeta) {
            data = { reloadTab: this.formMeta['reloadTab'], 'redirectUrl': this.formMeta['redirectUrl'], 'navigateId': id, queryParams: this.formMeta['queryParams'] };
          }
          this.dataShare.toggleCommonSidePaneState({ 'isOpened': false, ...data });
          this.closePane.emit(false);
        }

        // Reload the page.
        this.dataShare.setPageReload(true);
        this.dataShare.setCommonMetaReload(true);
        this.dataShare.setLoaderState({ loading: false });
      }
      this.saved = false;
    }
    setTimeout(() => {
      this.dataShare.setLoaderState({ loading: false });
      this.dataShare.setUploadModalReset(true);
      this.dataShare.toggleCommonSidePaneState({ 'isOpened': false });
    }, 500);
  }

  dialogToClose() {
    if (this.isConfigDisabled) {
      this.mixpanelWidgetEvent(false, 'SidePaneClosed', this.id ? this.id.toString() : '');
      this.closePane.emit(false);
      this.dataShare.setUploadModalReset(true);
      return;
    }

    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Discard",
      message: "Are you sure you want to discard changes?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => { }
        }, {
          text: "Discard",
          class: "btn btn-primary sbh-14 btn-lg",
          onClick: () => {
            this.mixpanelWidgetEvent(false, 'SidePaneClosed', this.id ? this.id.toString() : '');
            this.closePane.emit(true);
          }
        }
      ]
    });
  }

  reset() {
    this.resetVal +=1 ;
    this.formName = '';
    setTimeout(()=>{
      this.formName = this.data?.data?.key;
    },100);
    this.dataShare.setDocumentUploadIndex(0);
  }

  uploadDocumentRequired(values) {
    let flag = false;
    this.errorField = '';
    Object.entries(this.uploadDocumentRequiredFields).forEach(
      ([key, value]) => {
        this.errorField += value;
        if (values.hasOwnProperty(key) && values[key] && typeof values[key] === 'object' && values[key].name) {
          if (values[key].name === value) {
            flag = true;
          } else {
            return false;
          }
        }
      });
      return flag;
  }

  submitForm(){
    this.submit +=1;
  }

  onSubmit(values) {
    if (this.hasUploadComponent && this.uploadDocumentRequiredFields) {
      this.disabled = true;
      if (this.uploadDocumentRequired(this.form.value) && this.index <= 0) {
        this.formValid = false;
        let msg = this.uploadError + ' ' + this.errorField;
        this.utilService.setToast(msg, 'error');
        setTimeout(() => {
          this.disabled = false;
        },this.utilService.getToasterTimeout('error'));
      } else {
        this.formValid = true;
      }
    }
    if (this.formValid) {
      this.disabled = true;
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 85 });
      let patchData;
      let customFields = Object.assign({},values['customFields']);
      delete values['customFields'];
      values = this.formMeta && this.formMeta.hasOwnProperty('combineFields') ? this.fieldCS.combineFieldsIntoSingleField(this.formMeta, this.fields, values) : values;
      patchData = this.fieldCS.toFormDataFromJSON(values);
      patchData.append('customFields', JSON.stringify(customFields));
      if (this.formMeta && this.formMeta['isExtraParams']) {
        if (!this.formMeta['isSavePressed']) {
          if (!this.isSavePressed) {
            if (this.formMeta['params']) {
              this.formMeta['params'].forEach(param => {
                patchData.append(param.key, param.value);
              });
            }
          }
        } else {
          if (this.isSavePressed) {
            if (this.formMeta['params']) {
              this.formMeta['params'].forEach(param => {
                patchData.append(param.key, param.value);
              });
            }
          }
        }
      }

      if (this.id) {
        this.api.patchFormDataBaseURL(this.formSubmitUrl, this.id, patchData).subscribe((result) => {
          this.mixpanelWidgetEvent(true, 'NA', this.id.toString());
          this.showSnackBar(this.successSnackbarMessage);
          this.dataShare.toggleReloadDatatable(true);
          this.dataShare.setPageReload(true);
          this.saved = true;
          this.closeNav();
          this.reset();
          this.disabled = false;
          this.cdr.detectChanges();
        }, (error) => {
          this.utilService.setErrors(error,this.title);
          this.disabled = false;
          this.mixpanelWidgetEvent(false, this.errorSnackbarMessage.message, this.id.toString());
          this.dataShare.setLoaderState({ loading: false });
          this.showSnackBar(this.errorSnackbarMessage);
        });
      } else {
        this.api.postFormDataBaseURL(this.formSubmitUrl, patchData).subscribe((result) => {
          this.mixpanelWidgetEvent(true, 'NA', result.id);
          this.showSnackBar(this.successSnackbarMessage);

          if(this.formMeta?.['sequentialRequestConfig']) {
            const sequentialRequestConfig = this.formMeta?.['sequentialRequestConfig'];
            const fieldName = sequentialRequestConfig?.['url'].match(/{{(.*)}}/).pop();
            const url = sequentialRequestConfig?.['url'].replace('{{'+fieldName+'}}', result[fieldName])
            
            this.api.getBaseURL(url).subscribe(result => {
              this.utilService.setToast(result.message, 'success');
            }, (error) => {
              this.utilService.setToast(sequentialRequestConfig.errorMsg, 'error');
            });
          }

          if (this.isSavePressed) {
            if (this.formMeta && this.formMeta['storeKeyInLocalStorage']) {
              localStorage.setItem(this.formMeta['storeKeyInLocalStorage'], result.id);
            }
            this.dataShare.toggleReloadDatatable(true);
            this.saved = true;
            this.closeNav(result.id);
          } else {
            if (this.isAnotherButton) {
              this.saved = true;
              this.closeNav(result.id);
            } else {
              if (this.formMeta && this.formMeta['storeKeyInLocalStorage']) {
                localStorage.setItem(this.formMeta['storeKeyInLocalStorage'], result.id);
              }
              if(this.index>0){
                this.dataShare.setUploadDocsAfterCreate({ 'activeURL': this.router.url, 'navigateId': result.id, 'noRedirection': true });
              }
            }
          }
          this.reset();
          this.disabled = false;
          this.dataShare.setLoaderState({ loading: false });
          this.dataShare.toggleReloadDatatable(true);
          this.cdr.detectChanges();
        }, (error) => {
          this.utilService.setErrors(error, this.title);
          this.disabled = false;
          this.dataShare.setLoaderState({ loading: false });

          if(error?.error?.non_field_errors) {
            this.mixpanelWidgetEvent(false, error.error.non_field_errors[0], '');
            this.utilService.setToast(error.error.non_field_errors[0], 'error');
          } else {
            this.mixpanelWidgetEvent(false, this.errorSnackbarMessage.message, '');
            this.showSnackBar(this.errorSnackbarMessage);
          }
        });
      }
    }
  }

  showSnackBar(message: SnackBarMessage) {
    this.utilService.setToast(message.message, 'error', { iconClass: message.icon_class, timeout: message.time_out });
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(success: boolean, error: string, id: string) {
    let title = this.title.replace('Create ', '').replace('Edit ', '');
    let type = this.id ? 'Update' : 'Create';
    let timeTaken = new Date().getTime() - this.activityStartTime;
    this.mixpanelService.sidePaneEvent(title, type, success, error, id, timeTaken);
  }
}
