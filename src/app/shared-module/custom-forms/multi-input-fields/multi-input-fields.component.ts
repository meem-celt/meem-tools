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

  constructor(private fieldCS: FieldControlService, private api: ApiService,
    private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    if (this.fields.metaData && this.fields.metaData.buttonText) {
      this.buttonText = this.fields.metaData.buttonText;
    }
    this.api.getFormGroupConfiguration(this.formName + '_' + this.fields.key).subscribe((result: any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
        this.formFields = this.fieldCS.toExistingFormFieldObjects(this.formFields, result['results'][0]['fields']);
        this.form.setControl(this.fields.key, new FormArray([]));
        this.array = this.form.get(this.fields.key) as FormArray;
        this.formLoaded = true;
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

  deleteItem(index: number) {
    this.array.removeAt(index);
    this.cdr.detectChanges();
  }
}
