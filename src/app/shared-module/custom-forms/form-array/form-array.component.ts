import { Component, Input, AfterViewInit, SimpleChanges } from '@angular/core';
import { FormGroup, FormControl, FormArray } from '@angular/forms'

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

  constructor() {

  }

  ngAfterViewInit() {
    this.array = new FormArray([]);
    if (!this.form.get(this.formArrayName) && this.formArrayName) {
      this.form.addControl(this.formArrayName, this.array)
      this.addItem()
    }
    console.log(this.form)
  }

  ngOnChanges(changes: SimpleChanges) {
    // console.log(this.formFields, "this1", this.form, "thsi1", this.formArrayName)
  }

  get arrayControls(): FormArray { return this.form.get(this.formArrayName) as FormArray; }

  addItem() {
    this.array = this.form.get(this.formArrayName) as FormArray;
    if (this.arrayGroup) {
      this.array.push(this.arrayGroup);
    }
  }

  deleteItem(index){
    console.log(index)
    this.array = this.form.get(this.formArrayName) as FormArray;
    this.array.removeAt(index)
  }
}
