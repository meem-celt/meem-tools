import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges, Output, EventEmitter, ElementRef } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { OrderingState } from 'src/app/_models/orderingState';
import { SnackBarMessage } from 'src/app/_models/snackbar';
import { format } from 'date-fns';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-side-pane',
  templateUrl: './side-pane.component.html',
  styleUrls: ['./side-pane.component.scss']
})
export class SidePaneComponent implements OnInit, OnChanges {
  @Output() public closed = new EventEmitter<boolean>();
  @Input() formName: string;
  @Input() id: number;
  @Input() isActionItemPane;
  @Input() name;
  @Input() parentEntityId;
  @Input() isConfigDisabled: Boolean;
  @Input() errorMessage;
  title: string = "";
  subTitle;
  initialLoad = false;
  loader = false;
  isFormReset = false;
  formSubmitUrl: string;
  isRestrictToOne: boolean = false;
  restrictMsg: string;
  fields: any[] = [];
  form: FormGroup;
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
  addActionItemMetaData;
  isActionItemField = false;
  isStateOpen = true;
  isDetailsStateOpen = true;
  isAnotherTab = false;
  parentEntityData = [];
  tabs = [];
  tab;
  isAnotherButton = false;
  buttonTitle;
  editEntityName;
  saved = false;
  permission: string;
  formValid = true;
  formFieldOrderingState: OrderingState[] = [];
  index: any;
  errorField: string;
  uploadError: string;
  uploadDocumentRequiredFields = {};
  
  // Mixpanel
  activityStartTime = 0;

  constructor(private dataShare: DataShareService,
    private router: Router,
    private fieldCS: FieldControlService,
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder,
    private mixpanelService: MixpanelService,
    private utilService: UtilsService,
    private el: ElementRef) {
      this.dataShare.getDocumentUploadIndex().subscribe(index => {
        this.index = index;
      });
    }

  // Initialize an empty form and global add button toggle listner
  ngOnInit() {
    this.form = this.fieldCS.toFormGroup([]);
    this.activityStartTime = new Date().getTime();
    this.dataShare.getPermission().subscribe(permission=>{
        permission ? this.permission = permission : '';
    });
  }

  ngAfterViewChecked() {
    this.checkForAddingNewField();
    this.checkForActionItemData();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.formName && changes.formName.currentValue && changes.formName.currentValue !== changes.formName.previousValue) {
      if (!this.form) {
        this.initialLoad = false;
        this.dataShare.setLoaderState({ loading: true, loaderPosition: 85 });
        this.loader = false;
        this.formName = changes.formName.currentValue;
        this.getFormConfigurations(this.formName);
      }
    }
    if (changes.id && changes.id.currentValue) {
      this.id = changes.id.currentValue;
    }
  }

  getFormConfigurations(formName): void {
    this.api.getFormGroupConfiguration(formName).toPromise().then(result => {
      this.loadForm(result.results);
      this.setFormOrderingState(result.results);
    },(error) => {
      this.utilService.setErrors(error);
    });
  }

  checkForRestrictions() {
    if (this.isRestrictToOne && this.form.value.hasOwnProperty('object_id') && this.form.value['object_id'] && this.form.value['object_id']['id']) {
      this.api.getTicket('count', { object_id: this.form.value['object_id']['id'] }).subscribe(res => {
        if (res > 0) {
          this.utilService.setToast(this.restrictMsg + ' ' + this.form.value['content_type']['name'], 'error');
        } else {
          this.onSubmit()
        }
      })
    } else {
      this.onSubmit()
    }
  }

  loadForm(formData) {
    formData.forEach(fields => {
      if (!this.initialLoad) {
        this.initialLoad = true;
        if (this.id === undefined || this.id === null) {
          this.loader = true;
          this.dataShare.setLoaderState({ loading: false });
        }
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
      if (fields.showAddMore) {
        this.addMore = fields.showAddMore;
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
        this.tab = "mainTab";
        this.tabs = fields.meta['tabs'];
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
      this.fields = this.fieldCS.toExistingFormFieldObjects(this.fields, fields['fields']);
      this.fields = this.fieldCS.setDisabledOnUpdate(this.fields, this.id ? true : false);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
      this.getEditData();
      this.checkForCustomFields();
      this.checkForAdditionalFields();
    });
    if (formData && formData[0] && formData[0]['meta']) {
      if (formData[0]['meta']['hasUploadComponent']) {
        this.hasUploadComponent = true;
        if (formData[0]['meta']['uploadFormGroup']) {
          this.uploadFormGroup = formData[0]['meta']['uploadFormGroup'];
        } else {
          this.uploadFormGroup = '';
        }
        if(formData[0]['meta']['uploadDocumntRequiredFields']){
          this.uploadDocumentRequiredFields = formData[0]['meta']['uploadDocumntRequiredFields'];
          let result = formData[0]['fields'].find( ({ key }) => key === 'documents' );
          this.uploadError = result.errorLabel;
        } else {
          this.uploadDocumentRequiredFields = {};
          this.uploadError = '';
        }
      } else {
        this.hasUploadComponent = false;
      }
    }
    this.dynamicValueChangeListener(formData);
  }

  getEditData() {
    let dynamicFieldsKey = [];
    if (this.formSubmitUrl && this.id && !this.isFormReset) {
      let keys = this.fieldCS.getMetaKeys(this.fields).concat(this.fields.map(el => el.key));
      for (let i = 0; i < keys.length; i++) {
        if (this.previousValues.hasOwnProperty(keys[i])) {
          dynamicFieldsKey.push(keys[i]);
          delete keys[i];
        }
      }
      keys = keys.filter(el => !(el in dynamicFieldsKey));
      if (this.fields.some(el => el['metaData'].hasOwnProperty('isCustomField'))) {
        keys.push('customFields');
      }
      const params = {
        "fields": keys.join(","),
        "depth": 1
      };
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 85 });
      this.loader = false;
      this.form['isEditForm'] = true;
      this.form['recordId'] = this.id;
      this.api.getBaseURL(this.formSubmitUrl.concat(this.id.toString(), "/?", this.api.toQueryParams(params))).subscribe(result => {
        // Append custom fields to results
        if (result.hasOwnProperty('customFields')) {
          Object.assign(result, result['customFields']);
          delete result['customFields'];
        }
        this.fieldsData = result;
        result = this.updateDynamicFieldsToNewValues(dynamicFieldsKey, result);
        let formFields = this.fieldCS.populateValuesToFormFields(this.fields, result);
        this.fields = this.fieldCS.toFormFieldObjects(formFields);
        this.checkForAdditionalFields();
        setTimeout(() => {
          this.fieldCS.setValueToFormControl(this.form, this.fields, result);
        }, 500);
        setTimeout(() => {
          this.dataShare.setLoaderState({ loading: false });
          this.loader = true;
        }, 1200);
      },(error) => {
        this.utilService.setErrors(error);
      });
    }
  }

  checkForCustomFields() {
    this.customFields = this.fields.filter(field => { if (field.metaData && field.metaData['isCustomField']) { return field; } });
    this.addFieldsBasedOnValues = this.fields.filter(field => { if (field.metaData && field.metaData['checkValueToAddOtherField']) { return field; } });
    this.addActionItemMetaData = this.fields.filter(field => { if (field.metaData && field.metaData['hasActionItemMetaData']) { return field; } });
    if (this.addActionItemMetaData && this.addActionItemMetaData.length > 0) {
      this.isActionItemField = true;
    }
    if (this.parentEntityId) {
      this.setActionItemFieldData();
    }
  }

  checkForAdditionalFields() {
    this.fields.filter(field => {
      if (field.metaData && field.metaData['isAdditionalField']) {
        this.hasAdditionalFields = true;
        field['isAdditionalField'] = true;
      }
    });
  }

  checkForAddingNewField() {
    if (this.addFieldsBasedOnValues && this.addFieldsBasedOnValues.length > 0) {
      this.addFieldsBasedOnValues.forEach(res => {
        if (res && res['metaData']['checkValueToAddOtherField']) {
          this.form.controls[res['key']].valueChanges.subscribe(value => {
            // check if value of field is same as that is needed to add a new field
            if (value && res['metaData'] && value['name'] === res['metaData']['value']) {
              // check for metadata
              if (res && res['metaData'] && res['metaData']['addForm'] && res['metaData']['addForm']['key']) {
                // check if not exist, then add new control
                if (!this.form.get(res['metaData']['addForm']['key'])) {
                  let newForm = Object.assign({}, res['metaData']['addForm']);
                  this.form.addControl(res['metaData']['addForm']['key'], this.fb.control(newForm));
                  if (this.fieldsData && this.fieldsData.hasOwnProperty(res['key'])) {
                    if (this.fieldsData[res['key']] && this.fieldsData[res['key']].name) {
                      const field = res['metaData']['addForm']['key'];
                      this.api.getBaseURL(this.formSubmitUrl.concat(this.id.toString(), "/?&fields=" + field)).subscribe(result => {
                        if (result && result[field]) {
                          this.form.controls[res['metaData']['addForm']['key']].setValue(result[field]);
                        } else {
                          this.form.controls[res['metaData']['addForm']['key']].setValue('');
                        }
                      }, err => {
                        this.utilService.setErrors(err);
                        this.form.controls[res['metaData']['addForm']['key']].setValue('');
                      });
                    }
                  } else {
                    this.form.controls[res['metaData']['addForm']['key']].setValue('');
                  }
                  if (res['metaData']['addForm']['orderingNumber']) {
                    this.fields.splice(parseInt(res['metaData']['addForm']['orderingNumber']), 0, newForm);
                  } else {
                    this.fields.push(newForm);
                  }
                }
              }
            } else {
              // check if value doesn't match but control exist, then remove new control
              if (res && res['metaData'] && res['metaData']['addForm'] && res['metaData']['addForm']['key']) {
                if (this.form.get(res['metaData']['addForm']['key'])) {
                  this.form.removeControl(res['metaData']['addForm']['key']);
                  this.fields = this.fields.filter(field => field.key !== res['metaData']['addForm']['key']);
                }
              }
            }
          });
        }
      });
    }
  }

  updateDynamicFieldsToNewValues(dynamicFieldsKey, results) {
    dynamicFieldsKey.forEach(element => {
      if (this.currentValues.hasOwnProperty(element) && results.hasOwnProperty(element)) {
        results[element] = this.currentValues[element];
      } else if (this.currentValues.hasOwnProperty(element)) {
        Object.assign(results, { [element]: this.currentValues[element] });
      }
    });
    return results;
  }

  setFormOrderingState(formData) {
    let maxFormNumber = 0, maxOrderingNumber = 0;
    if (this.formFieldOrderingState.length > 0) {
      maxFormNumber = Math.max.apply(null, this.formFieldOrderingState.map(el => el.formOrder));
      maxOrderingNumber = Math.max.apply(null, this.formFieldOrderingState.map(el => el.orderingNumber));
    }
    formData.forEach(fields => {
      fields['fields'].forEach(field => {
        maxOrderingNumber += 1;
        const t: OrderingState = {
          key: field['key'],
          formOrder: maxFormNumber + 1,
          orderingNumber: maxOrderingNumber
        }
        this.formFieldOrderingState.push(t);
      });
    });
  }

  deleteFormOrderingStateUsingFormOrder(formOrder) {
    this.formFieldOrderingState = this.formFieldOrderingState.filter(el => el.formOrder <= formOrder);
  }

  dynamicValueChangeListener(formData) {
    formData.forEach(fields => {
      fields['fields'].forEach(field => {
        if (field['isDynamic']) {
          this.form.controls[field['key']].valueChanges.subscribe(value => {
            if(!value.hasOwnProperty('id')){
              let val = { "id": value, "name": value }
              value = val;
            }
            Object.assign(this.currentValues, { [field['key']]: value });
            if (value && !this.checkIsPreviousSame(field['key'], value) && value.hasOwnProperty('name')) {
              const currentLevel = this.formFieldOrderingState.filter(el => el.key === field['key']);
              if (currentLevel.length > 0) {
                const keys = this.formFieldOrderingState.filter(el => el.formOrder > currentLevel[0].formOrder).map(el => el.key);
                this.deleteFormOrderingStateUsingFormOrder(currentLevel[0].formOrder);
                this.form = this.fieldCS.removeExistingFormControlUsingKey(this.form, keys);
                this.fields = this.fieldCS.removeExistingFormObjectsUsingKey(this.fields, keys);
              }
              this.addMore = "";
              const additionalFormName = field['key'].toString().concat('_', value['name'].toString());
              this.getFormConfigurations(additionalFormName);
            }
          });
        }
      });
    });
  }


  checkIsPreviousSame(key, value) {
    if (this.previousValues && this.previousValues.hasOwnProperty(key)) {
      if (this.previousValues[key] === value['id']) {
        return true;
      } else {
        this.previousValues[key] = value['id'];
        return false;
      }
    }
    Object.assign(this.previousValues, { [key]: value['id'] });
    return false;
  }

  closeNav(id = null) {
    this.closed.emit(true);
    let noRedirection = false;
    if (this.formMeta && this.formMeta.hasOwnProperty('noRedirectUrlCheck')) {
      this.formMeta['noRedirectUrlCheck'].forEach(ele => {
        this.router.url.includes(ele) ? noRedirection = true : '';
      });
    }
    if (this.id) {
      if (this.isActionItemPane) {
        this.dataShare.toggleEditPaneState({ 'isOpened': false, 'activeURL': this.router.url, "isActionItemPane": true, id: this.form['editEntityId'] });
      } else {
        this.dataShare.toggleEditPaneState({ 'isOpened': false, 'activeURL': this.router.url });
      }
      this.dataShare.setLoaderState({ loading: false });
      if (this.isSavePressed) {
        if (this.formMeta && this.formMeta['redirectUrl']) {
          setTimeout(() => {
            if (this.formMeta['queryParams']) {
              this.router.navigate([this.formMeta['redirectUrl']], { queryParams: this.formMeta['queryParams'] });
            } else {
              this.router.navigate([this.formMeta['redirectUrl'], this.id]);
            }
          }, 2000);
        }
      }
    } else {
      // If upload component is there, redirection has to happen after documents are uploaded.
      if (this.hasUploadComponent) {
        if (this.isSavePressed && this.saved) {
          if (noRedirection) {
            this.dataShare.toggleAddState({ 'isOpened': false });
            this.formMeta['reloadTab'] ? this.dataShare.setTabReload(this.formMeta['reloadTab']) : '';
            this.dataShare.setLoaderState({ loading: false });
          } else if (this.formMeta && this.formMeta['redirectUrl']) {
            this.dataShare.setUploadDocsAfterCreate({ 'navigationUrl': this.formMeta['redirectUrl'], 'navigateId': id, 'noRedirection': noRedirection });
          } else {
            this.dataShare.setUploadDocsAfterCreate({ 'activeURL': this.router.url, 'navigateId': id });
          }
        } else {
          this.dataShare.toggleAddState({ 'isOpened': false, 'activeURL': this.router.url, 'navigateId': id });
          this.dataShare.setLoaderState({ loading: false });
        }
      } else {
        if (this.isActionItemPane) {
          this.dataShare.toggleAddState({ 'isOpened': false, 'activeURL': this.router.url, "isActionItemPane": true, id: this.form['editEntityId'] });
        } else if (this.formMeta && this.formMeta['reloadTab']) {
          this.dataShare.toggleAddState({ 'isOpened': false, 'activeURL': this.router.url, 'navigateId': id });
          this.dataShare.setTabReload(this.formMeta['reloadTab']);
        } else if (this.formMeta && this.formMeta['redirectUrl']) {
          if (this.formMeta['queryParams']) {
            this.dataShare.toggleAddState({ 'isOpened': false, 'activeURL': this.router.url, 'navigateId': id });
            this.router.navigate([this.formMeta['redirectUrl']], { queryParams: this.formMeta['queryParams'] });
          } else {
            this.dataShare.toggleAddState({ 'isOpened': false, 'activeURL': this.router.url, 'navigateId': id, 'navigationUrl': this.formMeta['redirectUrl'] });
          }
        } else {
          this.dataShare.toggleAddState({ 'isOpened': false, 'activeURL': this.router.url, 'navigateId': id });
        }
        this.dataShare.setLoaderState({ loading: false });
      }
      this.saved = false;
    }
    setTimeout(() => {
      this.dataShare.setUploadModalReset(true);
    }, 2000);
  }

  dialogToClose() {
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
            this.closeNav();
          }
        }
      ]
    });
  }

  reset() {
    this.form = this.fieldCS.toFormGroup([]);
    this.fields = [];
    this.isFormReset = true;
    this.formFieldOrderingState = [];
    this.previousValues = {};
    this.hasAdditionalFields = false;
    this.isActionItemField = false;
    this.parentEntityData = [];
    this.dataShare.setUploadModalReset(true);
    this.getFormConfigurations(this.formName);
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

  scrollTo(el: Element): void {
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  onSubmit() {
    this.form.markAllAsTouched();
    let filteredObjects = Object.keys(this.form.controls).filter(control_name=>this.form.controls[control_name]['status']=='INVALID');
    const firstElementWithError = this.el.nativeElement.querySelector('#'+filteredObjects[0]);
    this.scrollTo(firstElementWithError);
    return;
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

    if (this.form.valid && this.formValid) {
      this.disabled = true;
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 85 });
      let values;
      let patchData;
      if (this.id) {
        let changedFields = [];
        let disabledfields = [];
        Object.keys(this.form.getRawValue()).forEach(element => {
          if (this.form.controls[element].touched || this.form.controls[element].dirty) {
            changedFields.push(this.fields.find(el => el.key === element));
          } else if (this.form.controls[element].disabled) {
            disabledfields.push(element);
            changedFields.push(this.fields.find(el => el.key === element));
          }
        });
        disabledfields.forEach((element, index) => {
          const findIndex = changedFields.findIndex(el => el.key === element);
          const meta = changedFields[findIndex]['metaData'];
          const metaDisabled = ['disabledOnUpdate', 'lookUp', 'disabled'];
          if (!metaDisabled.some(el => meta.hasOwnProperty(el))) {
            changedFields.splice(findIndex, 1);
          }
        });
        values = this.fieldCS.toValues(changedFields, this.form.getRawValue());
        patchData = this.fieldCS.toFormDataFromJSON(values);
      } else {
        values = this.fieldCS.toValues(this.fields, this.form.getRawValue());
        patchData = this.fieldCS.toFormDataFromJSON(values);
      }

      if (this.customFields) {
        this.setCustomFieldsData(patchData, values);
      }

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
          // if (this.isSavePressed) {
          this.dataShare.toggleReloadDatatable(true);
          // }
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
          if (this.isSavePressed) {
            if (this.formMeta && this.formMeta['storeKeyInLocalStorage']) {
              localStorage.setItem(this.formMeta['storeKeyInLocalStorage'], result.id);
            }
            this.dataShare.toggleReloadDatatable(true);
            this.saved = true;
            this.closeNav(result.id);
          } else {
            if (this.isAnotherButton) {
              this.dataShare.toggleReloadDatatable(true);
              this.saved = true;
              this.closeNav(result.id);
            }else{
              if (this.formMeta && this.formMeta['storeKeyInLocalStorage']) {
                localStorage.setItem(this.formMeta['storeKeyInLocalStorage'], result.id);
              }
              this.dataShare.setUploadDocsAfterCreate({ 'activeURL': this.router.url, 'navigateId': result.id ,'noRedirection':true});
            }
          }
          this.reset();
          this.disabled = false;
          this.dataShare.setLoaderState({ loading: false });
          this.dataShare.toggleReloadDatatable(true);
          this.cdr.detectChanges();
        }, (error) => {
          this.utilService.setErrors(error,this.title);
          this.disabled = false;
          this.mixpanelWidgetEvent(false, this.errorSnackbarMessage.message, '');
          this.dataShare.setLoaderState({ loading: false });
          this.showSnackBar(this.errorSnackbarMessage);
        });
      }
    }
  }

  setCustomFieldsData(patchData, values) {
    let customFields = {};
    if (this.customFields && this.customFields.length > 0) {
      this.customFields.forEach(field => {
        if (field.key) {
          if (patchData.get(field.key))
            if (Array.isArray(values[field.key])) {
              customFields[field.key] = values[field.key].map(item => item.id);
            } else {
              customFields[field.key] = values[field.key];
            }
          patchData.delete(field.key);
        }
      });
      patchData.append('customFields', JSON.stringify(customFields));
    }
  }

  showSnackBar(message: SnackBarMessage) {
    this.utilService.setToast(message.message, 'error', { iconClass: message.icon_class, timeout: message.time_out });
  }

  checkForValidation() {
    let isValid = true;
    if (this.form.errors && Object.keys(this.form.errors).length > 0) {
      isValid = false;
    } else {
      this.fields.some(res => {
        if (res.required) {
          if (Array.isArray(this.form.getRawValue()[res.key])) {
            if (this.form.getRawValue()[res.key].length <= 0) {
              isValid = false;
            }
          } else {
            if (this.form.getRawValue()[res.key]) {
              if (this.form.controls[res.key].errors && Object.keys(this.form.controls[res.key].errors).length > 0) {
                isValid = false;
              }
            } else {
              isValid = false;
            }
          }
        } else {
          if (this.form.controls[res.key].errors && Object.keys(this.form.controls[res.key].errors).length > 0) {
            isValid = false;
          }
        }
      });
    }
    return isValid;
  }


  getEntityData(id) {
    this.form['editEntityId'] = id;
    this.parentEntityData = [];
    this.api.getBaseURL('core/dsrmeeting/?id=' + id + '&fields=salesPerson,advertiser__name,brand__name,meetingType__name,meetingDateTime,responseType__name&depth=2').subscribe(res => {
      if (res && res.results && res.results[0]) {
        Object.keys(res.results[0]).forEach(el => {
          let data;
          if (res.results[0][el]) {
            if (typeof (res.results[0][el]) === 'object') {
              if (res.results[0][el].hasOwnProperty('name')) {
                data = { "name": el.replace(/([A-Z])/g, " $1"), "value": res.results[0][el].name };
              } else if (res.results[0][el].hasOwnProperty('user')) {
                data = { "name": el.replace(/([A-Z])/g, " $1"), "value": res.results[0][el].user['username'] };
              }
            } else {
              if (res.results[0][el].includes('T')) {
                res.results[0][el] = res.results[0][el].split('T')[0];
                data = { "name": el.replace(/([A-Z])/g, " $1"), "value": format(new Date(res.results[0][el]), "dd MMM' 'yy'") };
              }
            }
          }
          this.parentEntityData.push(data);
        });
      }
    },(error) => {
      this.utilService.setErrors(error);
    });
  }

  checkForActionItemData() {
    if (this.addActionItemMetaData && this.addActionItemMetaData.length > 0) {
      this.addActionItemMetaData.forEach(res => {
        res['isActionItemField'] = true;
        if (res && res['key']) {
          if (this.form && this.form.controls[res['key']]) {
            this.form.controls[res['key']].valueChanges.subscribe(value => {
              if (value) {
                if (value['id']) {
                  if (res['prevValue'] !== value['id']) {
                    this.getEntityData(value['id']);
                    res['prevValue'] = value['id'];
                  } else {
                    res['prevValue'] = value['id'];
                  }
                } else {
                  res['prevValue'] = value['id'];
                  this.parentEntityData = [];
                }
              }
            });
          }
        }
      });
    }
  }

  setActionItemFieldData() {
    if (this.addActionItemMetaData && this.addActionItemMetaData.length > 0) {
      this.addActionItemMetaData.forEach(res => {
        if (this.form && this.form.controls[res['key']]) {
          if (!this.form.controls[res['key']].value) {
            this.api.getBaseURL(res['url'] + '&id=' + this.parentEntityId).subscribe(data => {
              if (data && data.results) {
                if (data.results.length > 0) {
                  this.form.controls[res['key']].setValue(data.results[0]);
                  this.form.controls[res['key']].disable();
                }
              }
            },(error) => {
              this.utilService.setErrors(error);
            });
          }
        }
      });
    }
  }

  toggleChevron($event) {
    this.isStateOpen = $event;
  }

  toggleDetailsChevron($event) {
    this.isDetailsStateOpen = $event;
  }

  trackByFn(index, field) {
    return field.key;
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(success: boolean, error: string, id: string) {
    let title = this.title.replace('Create ', '').replace('Edit ', '');
    let type = this.id ? 'Update' : 'Create';
    let timeTaken = new Date().getTime() - this.activityStartTime;
    this.mixpanelService.sidePaneEvent(title, type, success, error, id, timeTaken);
  }
}