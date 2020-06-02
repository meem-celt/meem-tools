import { Component, OnInit, Input } from '@angular/core';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms';
import { parse } from 'querystring';
import * as moment from 'moment'
import { findIndex } from 'rxjs/operators';
import { isBetween } from 'ngx-bootstrap/chronos/utils/date-compare';

@Component({
  selector: 'app-day-part',
  templateUrl: './day-part.component.html',
  styleUrls: ['./day-part.component.scss']
})
export class DayPartComponent implements OnInit {
  @Input() form: FormGroup;
  @Input() arrayGroup: FormGroup;
  @Input() formArrayName: string;
  @Input() formFields: any;
  timeZoneForm: FormGroup;
  weekTimeForm;
  colTable = [];
  colArr = [];
  rowArr = [];
  errorMessage;
  found = false;
  foundFeild = [];
  matchedDays = [];


  constructor(private fb: FormBuilder) { }

  ngOnInit() {
    this.weekTimeForm = this.fb.group({
      startTime: '',
      endTime: '',
      days: ''
    });
    Object.keys(this.form.get(this.formArrayName)['controls']).forEach(index => {
      const dayPartform = this.form.get(this.formArrayName)['controls'];
      if (dayPartform[index].controls.timeZone) {
        this.timeZoneForm = dayPartform[index];
      } else {
        if (!dayPartform[index].value.timeZone) {
          let entries = Object.entries(dayPartform[index].value);
          let row = [];
          entries.forEach(el => {
            row.push({ 'key': el[0], 'value': el[1] });
          });
          this.rowArr.push(row);
        }
      }
      if (dayPartform[index].controls.startTime && dayPartform[index].controls !== 'timeZone') {
        this.colArr = Object.keys(dayPartform[index].controls);
      }
    });
    this.colArr.map(el => {
      let col = { 'name': el };
      this.colTable.push(col);
    });
  }

  isRowAlreadyExist(rowArr, value) {
    rowArr.forEach((row, indices) => {
      row.forEach((feild) => {
        const daysSelected = value.days.split(',');
        if (feild.key === 'days') {
          const daysArr = feild.value.split(',');
          this.matchedDays = daysSelected.filter(x => daysArr.includes(x));
          if (this.matchedDays.length > 0) {
            this.found = true;
            if (!this.foundFeild.includes(indices)) { this.foundFeild.push(indices); }
          }
        }
      });
    });
  }

  addDayPart() {
    const value = this.weekTimeForm.value;
    this.found = false;
    this.matchedDays = [];
    this.foundFeild = [];
    let startTime, endTime;
    if (this.weekTimeForm.status === 'DISABLED') {
      this.isRowAlreadyExist(this.rowArr, value);
      if (!this.found) {
        let row = [];
        value.startTime = 'EXCLUDE';
        value.endTime = 'EXCLUDE';
        Object.entries(value).map(el => {
          row.push({ 'key': el[0], 'value': el[1] });
        });
        this.rowArr.push(row);
        this.removeValueFromForm();
        this.errorMessage = '';
      } else {
        this.removeValueFromForm();
        this.errorMessage = 'Days cannot be excluded';
      }
    } else {
      if (value.startTime && value.endTime) {
        startTime = new Date(moment(value.startTime.split(':'), 'HH:mm').valueOf()).getTime();
        endTime = new Date(moment(value.endTime.split(':'), 'HH:mm').valueOf()).getTime();
      }
      if ((value.startTime === '' || value.endTime === '' || value.days === '')) {
        this.removeValueFromForm();
        this.errorMessage = 'Please fill in start time, end time/exclude and days.!'
      } else if (value.startTime === value.endTime && this.weekTimeForm.status !== 'DISABLED') {
        this.removeValueFromForm();
        this.errorMessage = 'start time should cannot be same as the end time.';
      } else if (startTime > endTime && this.weekTimeForm.status !== 'DISABLED') {
        this.removeValueFromForm();
        this.errorMessage = 'start time should be less than end time.!';
      } else {
        this.isRowAlreadyExist(this.rowArr, value);
        if (!this.found) {
          let row = [];
          Object.entries(value).map(el => {
            row.push({ 'key': el[0], 'value': el[1] });
          });
          this.rowArr.push(row);
          this.removeValueFromForm();
          this.errorMessage = '';
        } else {
          let find = true;
          this.foundFeild.map(index => {
            this.rowArr[index].forEach(feild => {
              if (feild.key === 'startTime' || feild.key === 'endTime') {
                const time = new Date(moment(feild.value.split(':'), 'HH:mm').valueOf()).getTime()
                if (startTime === time || endTime === time) {
                  this.errorMessage = 'Please fill in start time, end time/exclude and days.!';
                  find = true;
                }
                if (startTime >= time && time <= endTime) {
                  this.errorMessage = 'selected time is between start time and end time.!';
                  find = true;
                }
              }
            });
          });
          if (!find) {
            let row = [];
            Object.entries(value).map(el => {
              row.push({ 'key': el[0], 'value': el[1] });
            });
            this.rowArr.push(row);
            this.removeValueFromForm();
            this.errorMessage = '';
          } else {
            this.errorMessage = 'Please fill in start time, end time/exclude and days.!';
            this.removeValueFromForm();
          }
        }
      }
    }
  }

  deleteItem(index) {
    this.rowArr.splice(index, 1);
  }

  removeValueFromForm() {
    let value = { 'startTime': '', 'endTime': '', 'days': '' };
    this.weekTimeForm.setValue(value);
  }

}
