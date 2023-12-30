import { Component, Input, AfterViewInit, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { UntypedFormGroup, UntypedFormArray, UntypedFormBuilder, FormGroup } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { MultiInputFormValidator } from './multi-input-feilds.validator';
import { Utility } from 'src/app/_helper/utils';
import { Subscription, lastValueFrom } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';

@Component({
  selector: 'app-multi-input-fields',
  templateUrl: './multi-input-fields.component.html'
})
export class MultiInputFieldsComponent implements AfterViewInit {
  @Output() public multiInputFieldAction =  new EventEmitter<{}>();
  @Input() form: UntypedFormGroup;
  @Input() fields: any;
  @Input() formName: string;
  @Input() formType: string;
  checkUrl: boolean = true;
  formFields = [];
  array: UntypedFormArray;
  formLoaded: boolean = false;
  buttonText = 'Add more';
  externalCall: boolean = false;
  activeUrl: any;
  id: any;
  attributes: any[] = [];
  title: string;
  editButton: string;
  readOnlyFormLoaded: boolean = false;
  readOnly: boolean = false;
  meta: any;
  lookUp: any ={id:''}; 
  currentURL: string;
  style: any;
  initialLoad: boolean = true;
  disabled = false;
  permission: string;
  url: string;
  maxLimit: number;
  isVertical: boolean;
  isDuplicate: boolean;
  firstLoadValueSet: Subscription;
  readOnlyMultipleInputSubscription: Subscription;
  permissionSubscription: Subscription;
  isFomEditableArr = [];

  constructor(private fieldCS: FieldControlService, private api: ApiService,
    private cdr: ChangeDetectorRef, private utilService: UtilsService,
    private dataShare: DataShareService, private fb: UntypedFormBuilder) { }

  ngAfterViewInit() {
    this.meta = this.fields?.metaData;
    this.title = this.meta?.title ?? '';
    this.editButton = this.meta?.editTitle ?? '';
    this.style = this.meta?.style;
    this.url = this.fields.url;
    this.getFormGroup();
    this.readOnlyMultipleInputSubscription = this.dataShare.getReadOnlyMultiInput().subscribe((result: any) => {
      this.checkUrl = result.url !== this.currentURL; 
      if (result.hasOwnProperty('readOnly')) {
        this.readOnly = result?.readOnly;
        this.readOnly ? this.readOnlyFormLoaded = this.readOnly : true;
        this.formLoaded = false;
        if (this.currentURL !== result.url || this.attributes.length == 0){
          this.externalCall = true;
          this.currentURL = result.url
          this.checkExternalCall();
          this.setCustomData();
        }
      }
    });
    if (this.fields?.metaData?.buttonText) {
      this.buttonText = this.fields.metaData.buttonText;
    }
    if (this.fields?.metaData?.maxLimit) {
      this.maxLimit = this.fields.metaData.maxLimit;
    }
    if (this.fields?.metaData?.isVertical) {
      this.isVertical = this.fields.metaData.isVertical;
    }
    if (this.fields?.metaData?.isDuplicate) {
      this.isDuplicate = this.fields.metaData.isDuplicate;
    }
    this.permissionSubscription = this.dataShare.getPermission().subscribe(permission => {
      permission ? this.permission = permission : '';
    });
  }

  valueSubscriptionOnFirstLoad() {
    this.firstLoadValueSet = this.form.controls[this.fields.key].valueChanges.subscribe(result => {
      if (result && this.formFields.length == 0) {
        this.setValueOnFirstLoad(result);
      }
      if (Array.isArray(result) && result.length > 0 && result.length !== this.isFomEditableArr.length) {
      /* 
        Condition is to check if each row(form) of form array is editable or not based upon some field value.
        This will be called on time of initialization, removal of form, addition of form or duplication of form.
        
        (result.length !== this.isFomEditableArr.length) -> This condition will make sure that the below function is 
        called only once or twice (initialization, add, remove or duplicate) only and not on other changes done to form
        array.
      */
        this.checkIfFormEditable(result);
      }
    });
  }

  setValueOnFirstLoad(result) {
    if (this.formFields.length > 0) {
      this.form.setControl(this.fields.key, this.setExistingValues(this.fields.value));
      this.cdr.detectChanges();
      this.firstLoadValueSet.unsubscribe();
    } else {
      setTimeout(() => {
        this.setValueOnFirstLoad(result);
      }, 50);
    }
  }

  getFormGroup() {
    const dynamicFieldPrefix = this.fields?.metaData?.['dynamicFieldPrefix'] ? this.fields?.metaData?.['dynamicFieldPrefix'] + '_' : '';
    let formName  = this.formName + '_' + dynamicFieldPrefix + this.fields.key;
    lastValueFrom(this.api.getFormGroupConfiguration(formName)).then((result: any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
        this.formFields = this.fieldCS.toExistingFormFieldObjects(this.formFields, result['results'][0]['fields']);
        this.form.setControl(this.fields.key, new UntypedFormArray([]));
        this.array = this.form.get(this.fields.key) as UntypedFormArray;
        const multiInputFormFields = JSON.parse(sessionStorage.getItem('multiInputFormFields')) ?? {}; 
        multiInputFormFields[this.fields.key] = this.formFields;
        sessionStorage.setItem('multiInputFormFields', JSON.stringify(multiInputFormFields));
        this.setValues();
        MultiInputFormValidator.setCustomValidatorsForMultiInputForm(this.array, result['results']);
        this.formLoaded = this.externalCall ? false : true;
        this.checkExternalCall();
        this.setCustomData();
        this.valueSubscriptionOnFirstLoad();
        this.cdr.detectChanges();
      }
    });
  }

  checkExternalCall() {
    if (this.externalCall && this.currentURL && this.checkUrl) {
      this.getAttributesDetails(this.currentURL);
    }
  }

  setValues() {
    if(Array.isArray(this.fields.value)) {
      this.fields.value = this.fields.value.filter(el => Object.keys(el).length !== 0);
    }
    if (this.fields?.value?.length > 0) {
      for (let i = 0; i < this.fields.value.length; i++) {
        this.addItem();
      }
    } else {
      if (this.fields?.metaData?.startEmpty) {
        this.cdr.detectChanges();
      } else {
        this.addItem(true);
      }
    }
  }

  addItem(scroll = false) {
    let formNew = JSON.parse(JSON.stringify(this.formFields));
    if (scroll && formNew && formNew.find((el: any) => el.key == 'id')) {
      formNew.find((el: any) => el.key == 'id').value = uuidv4();
    }
    this.array.push(this.fieldCS.toFormGroup(Object.values(formNew)));
    this.cdr.detectChanges();
    if (scroll && document.getElementById(this.fields.key + '#' + (this.array.length - 1))) {
      document.getElementById(this.fields.key + '#' + (this.array.length - 1)).scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  duplicateItem(form: UntypedFormGroup, index: number) {
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 50 });
    let formNew = JSON.parse(JSON.stringify(this.formFields));
    let duplicateForm = this.fieldCS.toFormGroup(Object.values(formNew)) as FormGroup;
    for (let i=0; i < formNew.length; i++) {
      if (!this.fields?.metaData?.excludeKeys.includes(formNew[i].key) && duplicateForm?.controls?.[formNew[i].key]) {
        if (formNew[i].key == 'id') {
          duplicateForm.controls[formNew[i].key].setValue(uuidv4());
          duplicateForm.controls[formNew[i].key].markAsTouched({ onlySelf : true });
          duplicateForm.controls[formNew[i].key].markAsDirty({ onlySelf : true });
        } else {
          duplicateForm.controls[formNew[i].key].setValue(form.value[formNew[i].key]);
        }
      }
    }
    duplicateForm.markAsTouched();
    duplicateForm.markAsDirty();
    this.array.insert(index + 1, duplicateForm);
    setTimeout(() => {
      this.dataShare.setLoaderState({ loading: false });
    }, 50);
    this.cdr.detectChanges();
  }

  getAttributesDetails(url: any) {
    if(url){
      this.api.getBaseURL(url).subscribe(result => {
        let param = this.meta ? this.meta['urlParam'] : 'results';
        if(result.hasOwnProperty(param) || (result.length>0 && result[0].hasOwnProperty(param))){
          this.attributes = result.hasOwnProperty(param) ? result[param] : result[0][param];
          this.dataShare.setLoaderState({ loading: false });
          this.form.setControl(this.fields.key, this.setExistingValues(this.attributes));
          this.initialLoad ? this.readOnlyFormLoaded = true: '';
        }
      })
    }
  }

  setExistingValues(attributes: any[]): UntypedFormArray {
    this.array = new UntypedFormArray([]);
    attributes = this.fieldCS.getValidValueFromArray(attributes);
    attributes.forEach(ele => {
      let obj = {};
      if (this.meta?.['lParam'] && this.meta?.['rParam']) {
        obj[this.meta['lParam']] = ele[this.meta['lParam']];
        obj[this.meta['rParam']] = [ele[this.meta['rParam']]];
      } else {
        obj = ele;
      }
      this.array.push(this.fb.group({
        ...obj
      }));
    });
    return this.array;
  }
  
  setCustomData() {
    if (this.meta?.['setCustomData']) {
      const value = this.meta['setCustomData']['value'];
      if (value && !this.fields.value)
        this.form.setControl(this.fields.key, this.setExistingValues(value));
        this.cdr.detectChanges();
    }
  }
  
  deleteItem(index: number) {
    const deleteKey = this.meta?.delete?.deleteKey ?? 'id';
    if (this.meta?.delete && index < this.array.value.length && this.array.value[index][deleteKey] && !isNaN(this.array.value[index][deleteKey])) {
      if (this.meta?.delete?.checkIfDeleteValid?.keyMapping && Array.isArray(this.meta.delete.checkIfDeleteValid.keyMapping)) {
        const keyMappingArr = this.meta.delete.checkIfDeleteValid.keyMapping;
        const isDeleteAllowed = keyMappingArr.some(obj => obj?.key && obj.hasOwnProperty('value') && this.array.value[index].hasOwnProperty(obj.key) && !Utility.checkIfNullOrUndefined(this.array.value[index]?.[obj.key]) && ((this.array.value[index]?.[obj.key]).toString() === (obj.value).toString()));
        if (isDeleteAllowed) {
          this.meta.delete.checkIfDeleteValid?.snackBarMessage ? this.utilService.setToast(this.meta.delete.checkIfDeleteValid.snackBarMessage) : '';
          return;
        }
      }
      const requestType = this.meta?.delete?.requestType ?? 'deleteBaseUrl';
      const url = this.meta?.delete?.url ?? this.url;
      let params = this.array.value[index].id;
      this.dataShare.showDialogBox({
        icon: "icon2-warning",
        title:  "Delete" + (this.title ? (' ' + this.title) : ''),
        message: "Are you sure you want to delete this" + (this.title ? (' ' + this.title) : '') + "?",
        irreversible: true,
        actions: [
          {
            text: "Cancel",
            class: "btn btn-light btn-lg sbh-14 d-color me-2"
          }, {
            text:  "Delete",
            class: "btn btn-danger sbh-14 btn-lg",
            onClick: () => {
              this.dataShare.setLoaderState({ loading: true });
              if(this.meta.delete?.paramMapping) {
                  params = Utility.renameKeyWithNewName(this.meta.delete.paramMapping, this.array.value[index]);
              }
              this.api[requestType](url, params).subscribe({
                next: () => {
                  this.delete(index);
                  this.dataShare.setLoaderState({ loading: false });
                  this.utilService.setToast((this.title ? (this.title + ' ') : '') + "Deleted successfully");
                  this.dataShare.setPageReload(true);
                  this.cdr.detectChanges();
                },
                error: () => {
                  this.dataShare.setLoaderState({ loading: false });
                  this.utilService.setToast("Failed to delete" + (this.title ? (' ' + this.title) : ''));
                }
              });
            }
          }
        ]
      });
    } else {
      this.delete(index);
    }
    this.array.markAsTouched();
    this.array.markAsDirty();
    this.cdr.detectChanges();
  }

  delete(index: number) {
    const deleteKey = this.meta?.delete?.deleteKey ?? 'id';
    let id = this.array.controls[index].value?.[deleteKey];
    let data = JSON.parse(sessionStorage.getItem(this.formType));
    let processedData = JSON.parse(sessionStorage.getItem(this.formType + 'Processed'));

    if (id) {
      if (data?.[this.fields.key]) {
        let index = data[this.fields.key].findIndex((el: any) => el.id == id);
  
        if (index > -1) {
          data[this.fields.key].splice(index, 1);
          sessionStorage.setItem(this.formType, JSON.stringify(data))
        }
      }
      if (processedData?.[this.fields.key]) {
        let index = processedData[this.fields.key].findIndex((el: any) => el.id == id);
  
        if (index > -1) {
          processedData[this.fields.key].splice(index, 1);
          sessionStorage.setItem(this.formType + 'Processed', JSON.stringify(processedData))
        }
      }
    }

    this.array.removeAt(index);
    this.multiInputFieldAction.emit({ action: 'Delete' });
  }

  checkIfEditableBasedOnValue(index) {
    let isEditable = true;
      /*
      check if form is editable based on fieldValue
        "checkIfEditableBasedOnFieldValue": {
          "lookUpKey": "is_editable",
          "value": "false"
        }
      */
    if(this.meta?.checkIfEditableBasedOnFieldValue?.lookUpKey) {
      const key = this.meta.checkIfEditableBasedOnFieldValue.lookUpKey;
      if (this.array?.value?.[index].hasOwnProperty(key) && !Utility.checkIfNullOrUndefined(this.array.value[index][key])) {
        isEditable = (this.array.value[index][key].toString() === (this.meta.checkIfEditableBasedOnFieldValue.value).toString()) ? false : true;
      }
    }
    return isEditable;
  }

  checkIfFormEditable(result) {
    if(this.meta?.checkIfEditableBasedOnFieldValue) {
      this.isFomEditableArr = result.map((el,index) => this.checkIfEditableBasedOnValue(index));
    }
  }

  submitFormIndex(index: number) {
    this.multiInputFieldAction.emit({ action: 'Update', index : index});
  }
      
  ngOnDestroy(): void {
    if (this.readOnlyMultipleInputSubscription) {
      this.readOnlyMultipleInputSubscription.unsubscribe();
    }
    if (this.permissionSubscription) {
      this.permissionSubscription.unsubscribe();
    }
    if (this.firstLoadValueSet) {
      this.firstLoadValueSet.unsubscribe();
    }
  }
}
