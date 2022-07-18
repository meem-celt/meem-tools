import { Component, Input, AfterViewInit, ChangeDetectorRef, SimpleChanges } from '@angular/core';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-multi-input-fields',
  templateUrl: './multi-input-fields.component.html'
})
export class MultiInputFieldsComponent implements AfterViewInit {
  @Input() form: FormGroup;
  @Input() fields: any;
  @Input() formName: string;

  checkUrl: boolean = true;
  formFields = [];
  array: FormArray;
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
  noLabel: boolean = false;
  lookUp: any ={id:''}; 
  currentURL: string;
  style: any;
  initialLoad: boolean = true;
  disabled = false;
  permission: string;
  constructor(private fieldCS: FieldControlService, private api: ApiService,
    private cdr: ChangeDetectorRef, private router: Router,
    private dataShare: DataShareService,
    private fb: FormBuilder) { }

  ngAfterViewInit() {
    this.getFormGroup();
    this.dataShare.getReadOnlyMultiInput().subscribe((result: any) => {
      this.checkUrl = result.url === this.currentURL ? false : true; 
      if (result.hasOwnProperty('readOnly')) {
        this.readOnly = result.readOnly;
        this.formLoaded = false;
        this.readOnlyFormLoaded = true;
        this.currentURL = result.url;
        this.externalCall = true;
        if (this.initialLoad) {
          this.initialLoad = false;
        } else {
          this.checkExternalCall();
        }
      }
    })

    if (this.fields?.metaData) {
      if (this.fields.metaData?.buttonText) {
        this.buttonText = this.fields.metaData.buttonText;
      }
    }
    this.dataShare.getPermission().subscribe(permission=>{
      permission ? this.permission = permission : '';
    })
  }

  getFormGroup() {
    let formName  = this.formName + '_'  + this.fields.key;
    this.api.getFormGroupConfiguration(formName).subscribe((result: any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
        this.meta = result['results'][0].meta;
        this.title = result['results'][0].title ? result['results'][0].title : '';
        this.editButton = this.meta?.['editTitle'] ? this.meta['editTitle'] : '';
        this.style = this.meta?.style;
        this.formFields = this.fieldCS.toExistingFormFieldObjects(this.formFields, result['results'][0]['fields']);
        this.form.setControl(this.fields.key, new FormArray([]));
        this.array = this.form.get(this.fields.key) as FormArray;
        if (this.meta && this.meta.noLabel) {
          this.noLabel = this.meta.noLabel;
        }
        this.setValues();
        this.formLoaded = this.externalCall ? false : true;
        this.checkExternalCall();
        this.setCustomDataByUrl();
      }
    });
  }

  checkExternalCall() {
    if (this.externalCall && this.currentURL && this.checkUrl) {
      this.getAttributesDetails(this.currentURL);
    }
  }

  setValues() {
    if (this.fields?.value?.length > 0) {
      for (let i = 0; i < this.fields.value.length; i++) {
        this.addItem();
      }
    }
  }

  addItem() {
    this.array.push(this.fieldCS.toFormGroup(this.formFields));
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

  setExistingValues(attributes: any[]): FormArray {
    this.array = new FormArray([]);
    attributes.forEach(ele => {
      let obj = {};
      if (this.meta?.['lParam']) {
        obj[this.meta['lParam']] = ele[this.meta['lParam']];
        obj[this.meta['rParam']] = [ele[this.meta['rParam']]];
      } else {
        obj = ele;
      }
      this.array.push(this.fb.group({
        ...obj
      })
      )
    })
    return this.array;
  }

  setCustomDataByUrl() {   
    if(this.meta?.['setCustomDataByUrl']) {
      const url = this.meta['setCustomDataByUrl']['url'];
      const lookUpKey = this.meta['setCustomDataByUrl']['lookUpKey'];
      const defaultValue = this.meta['setCustomDataByUrl']['defaultValue'];
      if(url) {
        this.api.getBaseURL(url).subscribe(res => {
           if(res && res[lookUpKey] && (typeof(res[lookUpKey]) === 'object' && Object.keys(res[lookUpKey]).length !== 0)) {
            this.form.setControl(this.fields.key, this.setExistingValues(Object.values(res[lookUpKey].value)));
           } else if(defaultValue){
             this.form.setControl(this.fields.key, this.setExistingValues(defaultValue));
           }
        });
      }
    }
  }

  deleteItem(index: number) {
    this.array.removeAt(index);
    this.cdr.detectChanges();
  }
}
