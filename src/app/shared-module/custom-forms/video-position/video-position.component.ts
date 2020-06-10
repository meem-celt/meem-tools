import { Component, OnInit, Input } from '@angular/core';
import { FormGroup, FormBuilder, FormArray } from '@angular/forms';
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
  videoPositionForm: FormGroup;
  colTable = [];
  colArr = [];
  rowArr = [];
  found = false;
  foundFeild = [];
  matchedPosition;
  errorMessage;
  constructor(private fb: FormBuilder, private fieldCS: FieldControlService) { }

  ngOnInit() {
    this.videoPositionForm = this.fb.group({
      midrollIndex: '',
      positionName: '',
      positionType: ''
    });
    Object.keys(this.form.get(this.formArrayName)['controls']).forEach(index => {
      const positionForm = this.form.get(this.formArrayName)['controls'];
      let entries = Object.entries(positionForm[index].value);
      let row = [];
      entries.forEach(el => {
        if(el[1]){
          row.push({ 'key': el[0], 'value': el[1] });
        }
      });
      if(row.length !== 0) {
        this.rowArr.push(row);
      }
      this.colArr = Object.keys(positionForm[index].controls);
    });
    this.colArr.map(el => {
      let col = { 'name': el };
      this.colTable.push(col);
    });
  }

  addRow(value) {
    let row = [];
    const valueArr = [];
    let positionValue = {};
    Object.entries(value).map(el => {
      if (el[0] === 'positionType') {
        positionValue = el[1];
        for (let i in positionValue) {
          valueArr.push(positionValue[i].index);
        }
        row.push({ 'key': el[0], 'value': valueArr.join() });
      } else {
        row.push({ 'key': el[0], 'value': el[1] });
      }
    });
    let array = this.form.get(this.formArrayName) as FormArray;
    if(this.rowArr.length == 0){
      value.positionType = valueArr.join();
      array.controls[0].setValue(value);
      this.rowArr.push(row);
    } else {
      array.push(this.fieldCS.toFormGroup(this.formFields));
      let length = this.rowArr.length;
      value.positionType = valueArr.join();
      array.controls[length].setValue(value);
      this.rowArr.push(row);
    }
    this.removeValueFromForm();
    this.errorMessage = '';
  }

  addPositon() {
    const value = this.videoPositionForm.value;
    if ((value.midrollIndex === '' || value.positionName === '' || value.positionType.length === 0)) {
      this.errorMessage = 'Pod position , position of pod and position in pod is required!'
    } else {
      this.found = false;
      let AnyMidrollValue = false;
      this.matchedPosition = '';
      this.foundFeild = [];
      this.rowArr.forEach((row, index) => {
        row.forEach((feild) => {
          const positionSelected = value.positionName;
          if (feild.key === 'positionName') {
            const positionName = feild.value;
            if (positionName === positionSelected) {
              this.found = true;
            }
            if (feild.value == "MIDROLL") {
              if ((this.rowArr[index][0].value).toString() === '0') {
                AnyMidrollValue = true;
              }
            }
          }
        });
      });
      if (!this.found) {
        this.addRow(value);
      } else {
        if (value.positionName === 'MIDROLL') {
          if (AnyMidrollValue) {
            this.errorMessage = 'Any Midroll position is selected, please remove it before adding a specific midroll position';
          } else {
            if (value.midrollIndex.toString() === '0') {
              this.errorMessage = 'Specific Midroll positions are selected, please remove it before adding Any Midroll position';
            } else {
              let isMidrollExist = false;
              this.rowArr.forEach((row) => {
                row.forEach((feild) => {
                  const midrollIndex = value.midrollIndex;
                  if (feild.key === 'midrollIndex') {
                    const midroll = feild.value;
                    if (midroll.toString() === midrollIndex.toString()) {
                      if (midrollIndex)
                        isMidrollExist = true;
                    }
                  }
                });
              });
              if (!isMidrollExist) {
                this.addRow(value);
              } else {
                this.errorMessage = 'Video position row already exist!';
              }
            }
          }
        } else {
          this.errorMessage = 'Video position row already exist!';
        }
      }
    }

  }

  deleteItem(index) {
    let array = this.form.get(this.formArrayName) as FormArray;
    this.rowArr.splice(index, 1);
    if(this.rowArr.length  == 0) {
      let value = { 'midrollIndex': '', 'positionName': '', 'positionType': '' };
      array.controls[0].setValue(value);
    } else {
      array.removeAt(index);
    }
    this.errorMessage = '';
  }

  removeValueFromForm() {
    let value = { 'midrollIndex': '', 'positionName': '', 'positionType': [] };
    this.videoPositionForm.setValue(value);
  }
}
