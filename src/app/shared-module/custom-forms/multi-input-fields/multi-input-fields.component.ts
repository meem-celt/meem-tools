import { Component, Input, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, FormArray } from '@angular/forms'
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
  constructor(private fieldCS: FieldControlService, private api: ApiService,
    private cdr: ChangeDetectorRef, private router: Router,
    private dataShare: DataShareService) { 
      [this.activeUrl, this.id] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
      this.dataShare.getReadOnly().subscribe(val=>{
        this.readOnly = val;
        if (this.readOnly) { this.formLoaded = false; this.readOnlyFormLoaded = !this.formLoaded; }
      })
    }

  ngAfterViewInit() {
    if (this.fields.metaData && this.fields.metaData.buttonText) {
      this.buttonText = this.fields.metaData.buttonText;
    }
    this.getFormGroup();
  }

  getFormGroup() {
    this.api.getFormGroupConfiguration(this.formName + '_' + this.fields.key).subscribe((result: any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
        let meta = result['results'][0].meta;
        this.title = result['results'][0].title?result['results'][0].title:'';
        this.editButton = meta?.['editTitle'] ? meta['editTitle'] :'';
         this.formFields = this.fieldCS.toExistingFormFieldObjects(this.formFields, result['results'][0]['fields']);
        this.form.setControl(this.fields.key, new FormArray([]));
        this.array = this.form.get(this.fields.key) as FormArray;
        if(meta && meta.readOnly){
          this.readOnly = meta.readOnly;
          this.readOnlyFormLoaded = this.readOnly;
          let index = meta.url.findIndex(url => this.activeUrl.includes(Object.keys(url)[0]));
          if(index>-1){
            this.getAttributesDetails(Object.values(meta.url[index])[0]);
          }
        }
        if (!this.readOnly) {
          this.formLoaded = true;
        }
        this.addItem();
        if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value.length > 1) {
          for (let i = 1; i < this.form.controls[this.fields.key].value.length; i++) {
            this.addItem();
          }
        }
      }
    });
  }

  addItem() {
    this.array.push(this.fieldCS.toFormGroup(this.formFields));
    this.cdr.detectChanges();
  }

  getAttributesDetails(url: any){
    this.api.getBaseURL(url.replace('$id',this.id)).subscribe(result=>{
      this.attributes = result.org;
    })
  }

  getFormattedString(text){
    return text.replaceAll('|',', ');
  }

  deleteItem(index: number) {
    this.array.removeAt(index);
    this.cdr.detectChanges();
  }
}
