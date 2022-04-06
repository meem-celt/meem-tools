import { Component, Input, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { Utility } from 'src/app/_helper/utils';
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
  @Input() expandSidePane: boolean;
  formFields = [];
  array: FormArray;
  formLoaded: boolean = false;
  buttonText = 'Add more';
  readOnly: boolean = false;
  activeUrl: any;
  id: any;
  attributes: any[] = [];
  title: string;
  editButton: string;
  readOnlyFormLoaded: boolean = false;
  meta: any;
  noLabel: boolean = false;
  lookUp: any ={id:''}; 
  currentURL: string;
  style: any;
  initialLoad: boolean = true;
  initialLookUp: boolean = true;
  constructor(private fieldCS: FieldControlService, private api: ApiService,
    private cdr: ChangeDetectorRef, private router: Router,
    private dataShare: DataShareService,
    private fb: FormBuilder) { }

  ngAfterViewInit() {
    [this.activeUrl, this.id] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    if (this.fields?.metaData?.readOnly) {
      this.readOnly = this.fields.metaData.readOnly;
    }
    this.formLoaded = !this.readOnly;
    this.readOnlyFormLoaded = this.readOnly;
    this.getFormGroup();
    if (this.fields.metaData && this.fields.metaData.buttonText) {
      this.buttonText = this.fields.metaData.buttonText;
    }
  }

  setValueIfFieldHasLookUp() {
    if (this.form.controls[this.fields.metaData['lookUp'] && this.fields.metaData['lookUp']['lookUpKey']]) {
      if (this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value) {
        this.lookUpValueChanger(this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value);
      }
      this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].valueChanges.subscribe((value) => {
        this.lookUpValueChanger(value);
      });
    }
  }

  lookUpValueChanger(value) {
    if (this.meta && this.lookUp.id != value.id) {
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 80 });
      this.readOnlyFormLoaded = false;
      this.formLoaded = false;
      this.lookUp = Object.assign({}, value);
      this.initialLookUp ? this.initialLookUp = false : this.setUrl() 
    }
  }

  setUrl() {
    if (this.meta?.lookupUrls) {
      let url: any;
      let index = this.meta.lookupUrls.findIndex(url => this.activeUrl.includes(url.path));
      if (index > -1) {
        url = this.initialLoad ? this.meta.lookupUrls[index].url.replace('$lookUpId', this.id) : this.lookUp.id ? this.meta.lookupUrls[index].lookupUrl.replace('$lookUpId', this.lookUp.id) : undefined;
        url ? this.getAttributesDetails(url) : '';
      }
      this.initialLoad = false;
    }
  }

  getFormGroup() {
    let formName  = this.formName + '_' + (this.fields.metaData.hasOwnProperty('prefix') ? this.fields.metaData.prefix + '_' :'')  +this.fields.key;
    this.api.getFormGroupConfiguration(formName).subscribe((result: any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
        this.meta = result['results'][0].meta;
        this.title = result['results'][0].title ? result['results'][0].title : '';
        this.editButton = this.meta?.['editTitle'] ? this.meta['editTitle'] : '';
        this.style = this.meta?.style;
        this.formFields = this.fieldCS.toExistingFormFieldObjects(this.formFields, result['results'][0]['fields']);
        this.form.setControl(this.fields.key, new FormArray([]));
        this.array = this.form.get(this.fields.key) as FormArray;
        this.setUrl();
        if (this.meta && this.meta.noLabel) {
          this.noLabel = this.meta.noLabel;
        }
        this.addItem();
        this.setValues();
        this.setValueIfFieldHasLookUp();
      }
    });
  }

  setValues() {
    if (this.form.controls[this.fields.key]?.value?.length > 1) {
      for (let i = 1; i < this.form.controls[this.fields.key].value.length; i++) {
        this.addItem();
      }
    }
  }

  addItem() {
    this.array.push(this.fieldCS.toFormGroup(this.formFields));
    this.cdr.detectChanges();
  }

  getAttributesDetails(url: any) {
    this.currentURL = url;
    if(url){
      this.api.getBaseURL(url).subscribe(result => {
        let param = this.meta ? this.meta['urlParam'] : 'results';
        this.attributes = result.hasOwnProperty(param) ? result[param] : result[0][param];
        this.dataShare.setLoaderState({ loading: false });
        this.readOnlyFormLoaded = true;
        this.form.setControl(this.fields.key, this.setExistingValues( this.attributes));
      })
    }
  }

  setExistingValues(attributes:any[]): FormArray {
    this.array = new FormArray([]);
    attributes.forEach(ele=>{
      let obj = {};
      obj[this.meta['lParam']] = ele[this.meta['lParam']];
      obj[this.meta['rParam']] = [ele[this.meta['rParam']]];
      this.array.push(this.fb.group({
        ...obj
      })
      )
    })

    return this.array;
  }

  deleteItem(index: number) {
    this.array.removeAt(index);
    this.cdr.detectChanges();
  }
}
