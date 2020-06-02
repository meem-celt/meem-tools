import { Component, OnInit, Input } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { IfStmt } from '@angular/compiler';
import { unwatchFile } from 'fs';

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
  constructor(private fb: FormBuilder) { }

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
        row.push({ 'key': el[0], 'value': el[1] });
      });
      this.rowArr.push(row);
      this.colArr = Object.keys(positionForm[index].controls);
    });
    this.colArr.map(el => {
      let col = { 'name': el };
      this.colTable.push(col);
    });
  }

  addPositon() {
    const value = this.videoPositionForm.value;
    if ((value.midrollIndex === '' || value.positionName === '' || value.positionType === '')) {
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
        let row = [];
        Object.entries(value).map(el => {
          if (el[0] === 'positionType') {
            let value = [];
            let positionValue = {};
            positionValue = el[1];
            for (let i in positionValue) {
              value.push(positionValue[i].index);
            }
            row.push({ 'key': el[0], 'value': value.join() });
          } else {
            row.push({ 'key': el[0], 'value': el[1] });
          }
        });
        this.rowArr.push(row);
        this.removeValueFromForm();
        this.errorMessage = '';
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
                let row = [];
                Object.entries(value).map(el => {
                  if (el[0] === 'positionType') {
                    let value = [];
                    let positionValue = {};
                    positionValue = el[1];
                    for (let i in positionValue) {
                      value.push(positionValue[i].index);
                    }
                    row.push({ 'key': el[0], 'value': value.join() });

                  } else {
                    row.push({ 'key': el[0], 'value': el[1] });
                  }
                });
                this.rowArr.push(row);
                this.removeValueFromForm();
                this.errorMessage = '';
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
    this.rowArr.splice(index, 1);
    this.errorMessage = '';
  }

  removeValueFromForm() {
    let value = { 'midrollIndex': '', 'positionName': '', 'positionType': [] };
    this.videoPositionForm.setValue(value);
  }
}
