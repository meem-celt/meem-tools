import { Component, Input, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, FormArray } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';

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
  formLoaded: boolean;
  buttonText = 'Add more';
  disabled = false;

  constructor(private fieldCS: FieldControlService, private api: ApiService,
    private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    if (this.fields?.metaData) {
      if (this.fields.metaData?.buttonText) {
        this.buttonText = this.fields.metaData.buttonText;
      }
      if (this.fields.metaData?.disableByDefault) {
        this.disabled = this.fields.metaData.disableByDefault;
      }
    }
    this.getFormGroup();
  }

  getFormGroup() {
    this.api.getFormGroupConfiguration(this.formName + '_' + this.fields.key).subscribe((result: any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
        this.formFields = this.fieldCS.toExistingFormFieldObjects(this.formFields, result['results'][0]['fields']);
        this.form.setControl(this.fields.key, new FormArray([]));
        this.array = this.form.get(this.fields.key) as FormArray;
        this.formLoaded = true;
        this.setValues();
      }
    });
  }

  setValues() {
    if (this.form.controls[this.fields.key]?.value?.length > 0) {
      for (let i = 0; i < this.form.controls[this.fields.key].value.length; i++) {
        this.addItem();
      }
    } else if (!this.disabled) {
      this.addItem();
    }
  }

  addItem() {
    if (this.disabled) {
      this.formFields.forEach(field => {
        if (field.metaData) {
          field.metaData = Object.assign(field.metaData, { disableByDefault: true });
        } else {
          field.metaData = { disableByDefault: true };
        }
      });
    }
    this.array.push(this.fieldCS.toFormGroup(this.formFields));
    this.cdr.detectChanges();
  }

  deleteItem(index: number) {
    this.array.removeAt(index);
    this.cdr.detectChanges();
  }
}
