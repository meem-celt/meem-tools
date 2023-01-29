import { ChangeDetectorRef, Component, Input, OnInit, Output, EventEmitter, ElementRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { SnackBarMessage } from 'src/app/_models/snackbar';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { catchError, forkJoin, Observable, of, pairwise } from 'rxjs';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input.field';
import { WizardService } from 'src/app/wizard-module/_service/wizard.service';

@Component({
  selector: 'app-form-pane',
  templateUrl: './form-pane.component.html',
  styleUrls: ['./form-pane.component.scss']
})
export class FormPaneComponent implements OnInit {
  @Output() closePane = new EventEmitter<boolean>();
  @Input() data: any;
  id: string;
  parentEntityId: string;
  isConfigDisabled: Boolean;
  errorMessage: string;
  title: string;
  loader = false;
  isTab = false;
  isFormReset = false;
  formSubmitUrl: string;
  fields: any[] = [];
  form: UntypedFormGroup;
  formMeta = {};
  addMore: string = "";
  successSnackbarMessage?: SnackBarMessage;
  errorSnackbarMessage?: SnackBarMessage;
  isSavePressed: boolean;
  previousValues: {} = {};
  currentValues: {} = {};
  fieldsData;
  addFieldsBasedOnValues;
  hasUploadComponent: boolean = false;
  uploadFormGroup: string = '';
  hasAdditionalFields = false;
  isAnotherTab = false;
  parentEntityData = [];
  tabs = [];
  activeTabIndex = 0;
  switchIndex = 0;
  customSubmitButtonName = '';
  editEntityName;
  saved = false;
  formValid = true;
  index: any;
  errorField: string;
  uploadError: string;
  uploadDocumentRequiredFields = {};
  resetVal = 0;
  submit = 0;
  submitWithoutError = 0;
  expandSidePane = false;
  isDuplicate = false;
  errorFields: string[] = [];
  errorSummary: any;
  errorFieldSubscriptions: any = {};
  labelFields: BaseInputField<any>[];
  formData: any;
  formDataProcessed: any;
  activeTab: any;
  tabConfig: any;
  validations: boolean[];
  gridConfig = {
    'templateColumns': 3,
    'mode': 'light',
    'isDetailPage': false,
    'templateRows': 2,
    'mixPanelExpanded': false,
  };
  // Mixpanel
  activityStartTime = 0;

  constructor(private dataShare: DataShareService,
    private router: Router,
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private mixpanelService: MixpanelService, 
    private el: ElementRef,
    private utilService: UtilsService,
    private wizardService: WizardService) {
      this.dataShare.getDocumentUploadIndex().subscribe(index => {
        this.index = index;
      });
    }

  ngOnInit() {
    if (this.data?.data) {
      this.id = this.data.data['id'];
      this.isConfigDisabled = this.data.data['isConfigDisabled'];
      this.errorMessage = this.data.data['errorMessage'];
      this.isDuplicate = this.data.data['duplicateData'];
      this.isTab = this.data.data['isTab'];

      if (this.isTab) {
        this.getTabsConfig(this.data.data['key']);
      } else {
        this.activeTab = {
          formGroup: this.data.data['key'],
          controlType: 'basicDetailsComponent',
          meta: {
            summary: this.data['summary']
          }
        }
        this.validations = [false];
      }
    }
    if (this.data?.data?.externalData) {
      this.formData = this.data.data.externalData;
    }
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 85 });
    this.activityStartTime = new Date().getTime();
    this.dataShare.getPermission().subscribe(permission => {
      if (permission == 'view') {
        this.isConfigDisabled = true;
        this.errorMessage = 'You don\'t have permission to edit this ' + this.title;
      }
    });
  }

  getTabsConfig(pageName: string) {
    this.api.getTabConfiguration(pageName).subscribe(result => {
      if (Array.isArray(result) && result.length > 0) {
        this.tabConfig = result[0];
        this.tabs = result[0].tab;
        this.title = result[0]['title'];
        this.activeTab = this.tabs[this.activeTabIndex];
        this.setData();
      }
    });
  }

  setData() {
    if (this.id) {
      let apiArray: Observable<any>[] = [];
      let urls: any[];
      if (this.tabConfig?.url) {
        if (this.tabConfig['meta'] && this.tabConfig['meta']['customGetURL']) {
          urls = [{ url: this.tabConfig['meta']['customGetURL'], params: '$id/?depth=1' }];
        } else {
          urls = [{ url: this.tabConfig.url, params: '/$id/?depth=1' }];
        }
      } else {
        urls = this.tabConfig?.meta?.api_urls;
      }
      urls.forEach(ele => {
        apiArray.push(this.api.getBaseURL((ele.url + ele.params).replace('$id', this.id)).pipe(catchError(() => of({}))));
      });
      forkJoin(apiArray).subscribe(results => {
        let formattedResults = Object.assign({}, ...results.map((result, index) => result?.results ? { [urls[index]['key']]: result.results } : result));
        if (this.isDuplicate && formattedResults?.name) {
          formattedResults['name'] = 'copy_'.concat(formattedResults['name']);
        }
        this.updateData(formattedResults);
      });
    } else {
      this.updateData({});
    }
  }

  async updateData(result: any) {
    if (this.tabConfig?.meta?.validations && (!this.id || this.isDuplicate)) {
      this.validations = this.tabConfig.meta.validations;
    } else if (this.id && !this.isDuplicate) {
      this.validations = [];
      for (let i = 0; i < this.tabs.length; i++) {
        if (this.tabs[i].controlType == 'targetingComponent') {
          this.validations.push(await this.wizardService.formGroupValidation(result, this.tabs[i]['formGroup']));
        } else {
          this.validations.push(true);
        }
      }
    } else {
      this.validations = Array(this.tabs.length).fill(false);
    }
    this.loader = true;
    this.dataShare.setLoaderState({ loading: false });
  }
  
  loadForm(formData) {
    formData.forEach(fields => {
      if (!this.loader) {
        this.loader = true;
        this.dataShare.setLoaderState({ loading: false });
        if (!this.isTab) {
          this.title = fields.title.replace('Create ', '').replace('Edit ', '').replace('Duplicate ', '');
        }
      }
      if (fields.isMainForm) {
        this.formSubmitUrl = fields.url;
        this.formMeta = fields.meta;
        this.successSnackbarMessage = fields.success_snackbar;
        this.errorSnackbarMessage = fields.error_snackbar;
      }
      
      // Check if edit
      // if (this.formSubmitUrl && this.id && !this.isFormReset) {
      //   fields['fields'] = fields['fields'].filter(field => !field['metaData'] || !field['metaData']['hiddenOnEdit']);
      // }

      if (fields.meta && fields.meta['isAnotherTab']) {
        this.isAnotherTab = true;
        this.tabs = [];
        fields.meta['tabs'].forEach((tab: any) => {
          this.tabs.push(tab.name);
        });
        if (this.id) {
          if (fields.meta['setTitle'] && fields.meta['getTitleUrl']) {
            this.api.getBaseURL(fields.meta['getTitleUrl'] + this.id + '/?fields=id,name').subscribe({ next: res => {
              if (res && res['name']) {
                this.editEntityName = res.name;
              }
            }, error: error => {
              this.utilService.setErrors(error);
            }});
          }
        }
      }
      if (fields.meta && fields.meta['customSubmitButtonName']) {
       this.customSubmitButtonName = fields.meta['customSubmitButtonName'];
      }
      this.labelFields = fields['fields'];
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

  changeTab(tab: number) {
    this.switchIndex = tab;
    tab == -1 ? this.submit++ : this.submitWithoutError++;
  }

  save(data: any, processed = false) {
    if (processed) {
      this.formDataProcessed = this.utilService.setSubmitData(this.formDataProcessed, data);
      if (this.switchIndex == -1) {
        if (this.validations.includes(false)) {
          this.changeTab(this.validations.findIndex(el => !el));
        } else {
          this.onSubmit();
        }
      } else {
        this.activeTabIndex = this.switchIndex;
        this.activeTab = this.tabs[this.activeTabIndex];
        this.cdr.detectChanges();
      }
    } else {
      this.formData = this.utilService.setSubmitData(this.formData, data);
    }    
  }
  
  closeNav(id = null) {
    let noRedirection = false, data = {}, noRedirectUrlCheck: string[] = [];
    if (this.formMeta?.['redirectUrl']) {
      noRedirectUrlCheck.push(this.formMeta['redirectUrl']);
    }
    if (this.formMeta?.['noRedirectUrlCheck']) {
      noRedirectUrlCheck = [...noRedirectUrlCheck, ...this.formMeta['noRedirectUrlCheck']];
    }
    noRedirection = noRedirectUrlCheck.findIndex(route => this.router.url.includes(route)) != -1;
    if (this.id) {
      if (this.isSavePressed) {
        if (this.formMeta && !noRedirection) {
          data = { 'redirectUrl': this.formMeta['redirectUrl'], 'navigateId': this.id, queryParams: this.formMeta['queryParams'] };
        }
        this.dataShare.setUploadDocsAfterCreate({ 'activeURL': this.router.url, 'navigateId': this.id });
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': false, ...data });
      }

      this.dataShare.setLoaderState({ loading: false });
      this.closePane.emit(false);
      this.id = null;
    } else {
      if (this.hasUploadComponent) {
        if (this.isSavePressed && this.saved) {
          if (noRedirection) {
            this.dataShare.setLoaderState({ loading: false });
          } else if (this.formMeta?.['redirectUrl']) {
            data = { 'redirectUrl': this.formMeta['redirectUrl'], 'navigateId': id };
            this.dataShare.setUploadDocsAfterCreate(data);
          } else {
            data = { 'activeURL': this.router.url, 'navigateId': id }
            this.dataShare.setUploadDocsAfterCreate(data);
          }
        } else {
          this.dataShare.setLoaderState({ loading: false });
          this.closePane.emit(false);
        }
      } else {
        if (this.isSavePressed) {
          if (this.formMeta) {
            data = { 'redirectUrl': this.formMeta['redirectUrl'], 'navigateId': id, queryParams: this.formMeta['queryParams'] };
          }
          this.closePane.emit(false);
        }

        this.dataShare.setLoaderState({ loading: false });
      }
      this.saved = false;
    }
    if (noRedirection) {
      data = { ...data, reload: true };
    }
    setTimeout(() => {
      this.dataShare.setLoaderState({ loading: false });
      this.dataShare.setUploadModalReset(true);
      this.dataShare.toggleCommonSidePaneState({ 'isOpened': false, ...data });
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
            this.dataShare.setUploadModalReset(true);
          }
        }
      ]
    });
  }

  reset() {
    this.resetVal++;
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

  createAnotherFunction() {
    this.formDataProcessed = {};
    this.formData = {};
    this.resetVal++;
    this.updateData({});
    this.activityStartTime = new Date().getTime();
  }

  onSubmit() {
    if (this.isTab) {
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 85 });
      this.wizardService.submitWizard(this.tabConfig, this.id, this.isDuplicate, this.activityStartTime, this.title, !this.isSavePressed, { function: () => { this.createAnotherFunction(); }, ngOnDestroy: () => { this.closePane.emit(false); } }, this.formDataProcessed, 'sidePane').then(result => {
        this.cdr.detectChanges();
      });
      return;
    }

    this.formValid = true;
    if (this.hasUploadComponent && this.uploadDocumentRequiredFields && this.uploadDocumentRequired(this.form.value) && this.index <= 0) {
      this.formValid = false;
      let msg = this.uploadError + ' ' + this.errorField;
      this.utilService.setToast(msg);
    }

    if (this.formValid) {
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 85 });
      if (this.formMeta?.['isExtraParams'] && this.formMeta?.['params'] && ((!this.formMeta['isSavePressed'] && !this.isSavePressed) || this.isSavePressed)) {
        this.formMeta['params'].forEach(param => {
          this.formDataProcessed[param.key] = param.value;
        });
      }
      
      if (this.id && !this.isDuplicate) {
        this.api.patchBaseURL(this.formSubmitUrl, this.id, this.formDataProcessed).subscribe({ next: () => {
          this.mixpanelWidgetEvent(true, 'NA', this.id.toString());
          this.utilService.setToast(this.successSnackbarMessage.message);
          this.saved = true;
          this.closeNav();
          this.reset();
          this.cdr.detectChanges();
        }, error: error => {
          this.errorHandling(error);
        }});
      } else {
        this.api.postBaseURL(this.formSubmitUrl, this.formDataProcessed).subscribe({ next: result => {
          this.mixpanelWidgetEvent(true, 'NA', result.id);
          this.utilService.setToast(this.successSnackbarMessage.message);

          if (this.formMeta?.['sequentialRequestConfig']) {
            const sequentialRequestConfig = this.formMeta?.['sequentialRequestConfig'];
            const fieldName = sequentialRequestConfig?.['url'].match(/{{(.*)}}/).pop();
            const url = sequentialRequestConfig?.['url'].replace('{{'+fieldName+'}}', result[fieldName])
            
            this.api.getBaseURL(url).subscribe({ next: result => {
              this.utilService.setToast(result.message);
            }, error: error => {
              this.utilService.setToast(sequentialRequestConfig.errorMsg);
            }});
          }

          if (this.isSavePressed) {
            if (this.formMeta && this.formMeta['storeKeyInLocalStorage']) {
              localStorage.setItem(this.formMeta['storeKeyInLocalStorage'], result.id);
            }
            this.saved = true;
            this.closeNav(result.id);
          } else {
            if (this.formMeta && this.formMeta['storeKeyInLocalStorage']) {
              localStorage.setItem(this.formMeta['storeKeyInLocalStorage'], result.id);
            }
            if (this.index > 0) {
              this.dataShare.setUploadDocsAfterCreate({ 'activeURL': this.router.url, 'navigateId': result.id, 'noRedirection': true });
            }
          }
          this.reset();
          this.dataShare.setLoaderState({ loading: false });
          this.cdr.detectChanges();
        }, error: error => {
          this.errorHandling(error);
        }});
      }
    }
  }

  errorHandling(error: any) {
    this.utilService.setToast(this.errorSnackbarMessage.message);
    if (error.status != 500) {
      let result = error.error;
      if (result?.non_field_errors) {
        result.non_field_errors = result.non_field_errors.filter((el: any) => typeof el == 'object');
        result = Object.assign(result, ...result.non_field_errors);
        delete result.non_field_errors;
      }
      Object.keys(result).forEach(errorField => {
        if (Array.isArray(result[errorField])) {
          if (result[errorField].length) {
            result[errorField] = result[errorField][0];
          } else {
            delete result[errorField];
          }
        }
        if (typeof result[errorField] != 'string') {
          delete result[errorField];
        }
      });
      this.errorFields = Object.keys(result);
      this.errorSummary = { ...result };
      this.errorFields.forEach(error => {
        let field = this.labelFields.find(labelField => labelField.key == error);
        this.errorSummary[field.label] = this.errorSummary[error];
        delete this.errorSummary[error];
      });
      this.setErrors(this.form);
    }

    Object.entries(this.errorSummary).forEach(error => {
      this.utilService.setToast(error.join(': '));
    });
    this.mixpanelWidgetEvent(false, Object.entries(this.errorSummary).map(error => error.join(': ')).join(', '), '');
    this.dataShare.setLoaderState({ loading: false });
  }

  setErrors(event: UntypedFormGroup) {
    this.form = event;
    let first = true;
    for (let i = 0; i < this.errorFields.length; i++) {
      let formField = this.form.controls[this.errorFields[i]];
      if (formField) {
        if (this.errorFieldSubscriptions[this.errorFields[i]]) {
          this.errorFieldSubscriptions[this.errorFields[i]].unsubscribe();
        }
        if (first) {
          first = false;
          const firstElementWithError = this.el.nativeElement.querySelector('#' + this.errorFields[i] + "_field");
          if (firstElementWithError) {
            firstElementWithError.scrollIntoView({behavior: "smooth", block:"end"});
          }
          this.cdr.detectChanges();
        }
        formField.setErrors({ 'incorrect': true, 'customError': this.errorSummary[this.errorFields[i]] });
        event.setErrors({ 'incorrect': true, 'customError': this.errorSummary[this.errorFields[i]] });
        this.errorFieldSubscriptions[this.errorFields[i]] = formField.valueChanges.pipe(pairwise()).subscribe(([previousValue, currentValue]) => {
          if (previousValue != currentValue) {
            formField.setErrors(null);
            event.setErrors(null);
            this.errorFieldSubscriptions[this.errorFields[i]].unsubscribe();
            delete this.errorFieldSubscriptions[this.errorFields[i]];
            this.errorFields.splice(i, 1);
          }
        });
      }
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(success: boolean, error: string, id: string) {
    let title = this.title;
    let type = this.id ? 'Update' : 'Create';
    let timeTaken = new Date().getTime() - this.activityStartTime;
    this.mixpanelService.sidePaneEvent(title, type, success, error, id, timeTaken);
  }
}
