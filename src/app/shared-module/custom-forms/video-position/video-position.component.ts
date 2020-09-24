import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';

@Component({
  selector: 'app-video-position',
  templateUrl: './video-position.component.html',
  styleUrls: ['./video-position.component.scss']
})
export class VideoPositionComponent implements OnInit {
  @Input() form: FormGroup;
  @Input() arrayGroup: FormGroup;
  @Input() formArrayName: string;
  @Input() formFields: any;
  array: FormArray;
  constructor(private fieldCS: FieldControlService) { }

  ngOnInit() {
  }

  addItem() {
    this.array = this.form.get(this.formArrayName) as FormArray;
    if (this.formFields) {
      this.array.push(this.fieldCS.toFormGroup(this.formFields));
    }
  }

  deleteItem(index) {
    this.array = this.form.get(this.formArrayName) as FormArray;
    if (this.array.controls[index].value['positionType'] && this.array.controls[index].value['positionType'].name === 'MIDROLL') {
      let midrollIndex = this.array.controls[index].value['midrollIndex'];
      if (midrollIndex) {
        let indexValue = this.array['Midroll'].indexOf(midrollIndex);
        this.array['Midroll'].splice(indexValue, 1);
      }
    }
    this.array.removeAt(index)
  }

}
