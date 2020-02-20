import { Component, Input, AfterViewInit, SimpleChanges } from '@angular/core';
import { FormGroup, FormControl, FormArray } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';

@Component({
  selector: 'app-form-array',
  templateUrl: './form-array.component.html',
  styleUrls: ['./form-array.component.scss']
})
export class FormArrayComponent implements AfterViewInit {
  @Input() form: FormGroup;
  @Input() arrayGroup: FormGroup;
  @Input() formArrayName: string;
  @Input() formFields: any;
  array: FormArray;

  constructor(private fieldCS: FieldControlService) {

  }

  ngAfterViewInit() {
    this.array = new FormArray([]);
    if (!this.form.get(this.formArrayName) && this.formArrayName) {
      this.form.addControl(this.formArrayName, this.array)
      this.addItem()
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    // console.log(this.formFields, "this1", this.form, "thsi1", this.formArrayName)
  }

  get arrayControls(): FormArray { return this.form.get(this.formArrayName) as FormArray; }

  addItem() {
    this.array = this.form.get(this.formArrayName) as FormArray;
    if (this.formFields) {
      this.array.push(this.fieldCS.toFormGroup(this.formFields));
    }
  }

  deleteItem(index){
    this.array = this.form.get(this.formArrayName) as FormArray;
    this.array.removeAt(index)
  }
}
