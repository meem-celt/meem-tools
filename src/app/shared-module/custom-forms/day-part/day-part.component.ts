import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { FormGroup, FormArray, FormBuilder, FormControl } from '@angular/forms';
import { FieldControlService } from '../_service/field-control.service';
import * as uuid from 'uuid';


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
  colTable = [];   //el.days = el.days.split(',');
  colArr = [];
  rowArr = [];
  errorMessage;
  found = true;
  foundFeild = [];
  matchedDays = [];
  excludeTimeIdArr = [];
  excludeTimeId;
  @Output() dayTimeValues = new EventEmitter();
  @Output() timeZoneValues = new EventEmitter();
  @Output() isInvalid = new EventEmitter();
  array;
  timeForm;
  time: Date = new Date();
  dayPartValues = [];
  deadLockError = false;
  deadLockErrorMessage;
  sortedFormFields = [];

  constructor(private fb: FormBuilder, private fieldCS: FieldControlService, private cdr : ChangeDetectorRef) { }

  ngOnInit() {
    this.formFields.forEach((el,index) => {
      let order = el.order;
      if(el.key === 'startTime') {
        el.order = 0;
        this.sortedFormFields[el.order] = el;
      }
      if(el.key === 'endTime') {
        el.order = 1;
        this.sortedFormFields[el.order] = el;
      }
      if(el.key === 'timeZone') {
        el.order = 2;
        this.sortedFormFields[el.order] = el;
      }
      if(el.key === 'days') {
        el.order = 3; 
        this.sortedFormFields[el.order] = el;

      }
    });
    this.formFields = this.sortedFormFields;
    this.array = this.form.get(this.formArrayName) as FormArray;
    this.timeZoneForm = this.fb.group({
      timeZone: ''
    });
    Object.keys(this.form.get(this.formArrayName)['controls']).forEach(index => {
      const dayPartform = this.form.get(this.formArrayName)['controls'];
      this.excludeTimeId = uuid.v4();
      if (dayPartform[index].value.days === '') {
        dayPartform[index].value.days = [];
      }
      if (dayPartform[index].value.startTime === '' && dayPartform[index].value.endTime === '') {
        this.time.setHours(0);
        this.time.setMinutes(0);
        dayPartform[index].value.startTime = this.time;
        dayPartform[index].value.endTime = this.time;
      }
      if (dayPartform[index].value.startTime && dayPartform[index].value.endTime && dayPartform[index].value.startTime !== '' && dayPartform[index].value.endTime !== '') {
        const days = [];
        if (dayPartform[index].value && dayPartform[index].value.days.length > 0) {
          dayPartform[index].value.days.filter(el => { days.push(el.name) });
        }
        let obj = { 'id': this.excludeTimeId, 'days': days, 'startTime': dayPartform[index].value.startTime, 'endTime': dayPartform[index].value.endTime };
        this.dayPartValues.push(obj);
        dayPartform[index]['id'] = this.excludeTimeId;
        const timeValue = dayPartform[index].value.startTime;

        if (dayPartform[index].value.startTime === dayPartform[index].value.endTime) {
          this.excludeTimeIdArr.push({ 'id': this.excludeTimeId, 'checked': true });
       } else {
          if (dayPartform[index].value.startTime === dayPartform[index].value.endTime) {
            this.excludeTimeIdArr.push({ 'id': this.excludeTimeId, 'checked': null, 'errorMessage': 'start Time cannot be equal to end Time!' });
          } else {
            this.excludeTimeIdArr.push({ 'id': this.excludeTimeId, 'checked': null });
          }
        }
      } else {
        this.excludeTimeIdArr.push({ 'id': this.excludeTimeId, 'checked': null });
        this.timeZoneForm.controls['timeZone'].setValue(dayPartform[index].value.timeZone);
      }
    });
    this.dayTimeValues.emit(this.dayPartValues);
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
    this.timeZoneForm.controls['timeZone'].valueChanges.subscribe((result) => {
      this.timeZoneValues.emit(result);
    });

  }

  addItem() {
    if (!this.deadLockError) {
      this.excludeTimeId = uuid.v4();
      let length = this.excludeTimeIdArr.length;
      this.excludeTimeIdArr.push({ 'id': this.excludeTimeId, 'checked': true });
      let value = { 'days': [], 'startTime': 'EXCLUDE', 'endTime': 'EXCLUDE', 'timeZone': '' };
      this.array = this.form.get(this.formArrayName) as FormArray;
      if (this.formFields) {
        this.array.push(this.fieldCS.toFormGroup(this.formFields));
      }
      this.form.controls[this.formArrayName]['controls'][length].setValue(value);
      this.form.controls[this.formArrayName]['controls'][length].disable();
      this.form.controls[this.formArrayName]['controls'][length]['id'] = this.excludeTimeId;
      // this.time.setHours(0);
      // this.time.setMinutes(0);
      let obj = { 'id': this.excludeTimeId, 'days': [], 'startTime': 'EXCLUDE', 'endTime': 'EXCLUDE' };
      this.dayPartValues.push(obj);
      this.dayTimeValues.emit(this.dayPartValues);
    } else {
      this.deadLockErrorMessage = 'Please resolve the deadlock error first';
    }
  }

  deleteItem(form) {
    if (!this.deadLockError) {
      let id = form.id;
      const formIndex = this.excludeTimeIdArr.findIndex(o => o.id === id);
      const index = this.dayPartValues.findIndex(o => o.id === id);
      this.dayPartValues.splice(index, 1);
      this.excludeTimeIdArr.splice(formIndex, 1);
      let array = this.form.get(this.formArrayName) as FormArray;
      array.removeAt(formIndex);
    } else {
      this.deadLockErrorMessage = 'Please resolve the deadlock error first';
    }
  }

  removeValueFromForm() {
    let value = { 'startTime': '', 'endTime': '', 'days': '', 'weekDays': '' };
    this.weekTimeForm.setValue(value);
  }


  diasbleTimeForm(value, index, formIndex) {
    value.startTime = 'EXCLUDE';
    value.endTime = 'EXCLUDE';
    this.form.controls[this.formArrayName]['controls'][formIndex].setValue(value);
    this.form.controls[this.formArrayName]['controls'][formIndex].disable();
    this.excludeTimeIdArr[formIndex].checked = true;
    this.dayPartValues[index].startTime = value.startTime;
    this.dayPartValues[index].endTime = value.endTime;
  }

  getMatchedRows(matchedDaysForm, form) {
    this.excludeTimeIdArr.forEach((element, index) => {
      if (matchedDaysForm.includes(element.id)) {
        this.excludeTimeIdArr[index]['errorMessage'] = 'Days already selected and cannot be excluded';
      } else {
        if (this.excludeTimeIdArr[index]['errorMessage'] === 'Days already selected and cannot be excluded' && this.excludeTimeIdArr[index].id !== form.id) {
          this.excludeTimeIdArr[index]['errorMessage'] = '';
        }
      }
      if (element.id !== form.id) {
        this.excludeTimeIdArr[index]['disable'] = true;
      }
    });
  }

  findMatchedForm(form, formIndex) {
    let indexFound = false;
    let matchedFormArr = [];
    let dayArr = [];
    dayArr = form.value.days;
    if (dayArr.length > 0) {
      dayArr.filter(day => {
        this.dayPartValues.forEach((element, index) => {
          if (element.days.includes(day.name) && element.id !== form.id && element.startTime.getHours() === this.time.getHours() &&
            element.startTime.getMinutes() === this.time.getMinutes()) {
            indexFound = true;
            if (!matchedFormArr.includes(element.id)) {
              matchedFormArr.push(element.id);
            }
            this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Time already selected!';
          }
        });
      });
    }
    if (indexFound) {
      matchedFormArr.push(form.id);
      this.deadLockError = true;
      this.excludeTimeIdArr.forEach((element, index) => {
        if (matchedFormArr.includes(element.id) && element.id !== form.id) {
          this.excludeTimeIdArr[index]['errorMessage'] = 'Time already selected!';
        }
        else {
          if (this.excludeTimeIdArr[index]['errorMessage'] === 'Days already selected and cannot be excluded') {
            this.excludeTimeIdArr[index]['errorMessage'] = '';
          }
        }
        if (element.id !== form.id) {
          this.excludeTimeIdArr[index]['disable'] = true;
        }
      });
    }
    if (!indexFound) {
      this.excludeTimeIdArr.forEach((element, index) => {
        if (element.id !== form.id) {
          this.excludeTimeIdArr[index]['disable'] = false;
          if (this.excludeTimeIdArr[index]['errorMessage'] === 'Days already selected and cannot be excluded') {
            this.excludeTimeIdArr[index]['errorMessage'] = '';
          }
        };
      });
      this.excludeTimeIdArr[formIndex]['errorMessage'] = '';
      this.deadLockError = false;
      this.deadLockErrorMessage = '';
    }

  }

  disableForm(event, formIndex, form) {
    let value = this.array.controls[formIndex].value;
    const index = this.dayPartValues.findIndex(o => o.id === form.id);
    // const formIndex = this.excludeTimeIdArr.findIndex(o => o.id === form.id);
    const days = this.dayPartValues[index].days;
    let found = false;
    let matchedDaysForm = [];
    if (event.target.checked) {
      this.dayPartValues.forEach((element) => {
        if (element.id !== form.id) {
          if (days.length === 0) {
            this.diasbleTimeForm(value, index, formIndex);
            this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Select day before excluding it!';
            this.excludeTimeIdArr[formIndex].checked = false;
          } else {
            this.diasbleTimeForm(value, index, formIndex);
            days.map(day => {
              if (element.days.includes(day)) {
                found = true;
                if (!matchedDaysForm.includes(element.id)) {
                  matchedDaysForm.push(element.id);
                }
                this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Days with time already selected. You cannot exclude!';
              }
            });
          }
        }
      });
      if (found) {
        this.deadLockError = true;
        this.getMatchedRows(matchedDaysForm, form);
        this.diasbleTimeForm(value, index, formIndex);
      }
      if (!found) {
        this.diasbleTimeForm(value, index, formIndex);
      }
    } else {
      this.time.setHours(0);
      this.time.setMinutes(0);
      let time: Date = new Date();
      time.setHours(0);
      time.setMinutes(15)
      value.startTime = this.time;
      value.endTime = time;
      this.form.controls[this.formArrayName]['controls'][formIndex].enable();
      this.form.controls[this.formArrayName]['controls'][formIndex].setValue(value);
      this.excludeTimeIdArr[formIndex].checked = false;
      this.dayPartValues[index].startTime = value.startTime;
      this.dayPartValues[index].endTime = value.endTime;
      this.findMatchedForm(form, formIndex);
    }
    this.dayTimeValues.emit(this.dayPartValues);
  }

  getDateSelected(value) {
    let daySelected = value[0];
    let formId = value[1].id;
    const formIndex = this.excludeTimeIdArr.findIndex(o => o.id === formId);
    const id = this.dayPartValues.findIndex(o => o.id === formId);
    let formValue = value[1].value;
    let found = false;
    let matchedFormArr = [];
    let alreadyExcluded = false;
    if (formValue.startTime !== 'EXCLUDE' && formValue.endTime !== 'EXCLUDE') {
      if (this.dayPartValues) {
        this.dayPartValues.forEach((element, index) => {
          if (element.id !== formId && element.days.includes(daySelected.name)) {
            found = true;
            if (formValue.startTime.getTime() === formValue.endTime.getTime() && element.startTime !== 'EXCLUDE') {
              if (!this.dayPartValues[id].days.includes(daySelected.name)) {
                this.dayPartValues[id].days.push(daySelected.name);
              }
              this.excludeTimeIdArr[formIndex]['errorMessage'] = 'start and end time cannot be same.!';
            } else if (formValue.startTime.getTime() > formValue.endTime.getTime()) {
              if (!this.dayPartValues[id].days.includes(daySelected.name)) {
                this.dayPartValues[id].days.push(daySelected.name);
              }
              this.excludeTimeIdArr[formIndex]['errorMessage'] = 'start time cannot be less than end time.!';
            } else if (formValue.endTime.getTime() < formValue.endTime.getTime()) {
              if (!this.dayPartValues[id].days.includes(daySelected.name)) {
                this.dayPartValues[id].days.push(daySelected.name);
              }
              this.excludeTimeIdArr[formIndex]['errorMessage'] = 'end time cannot be greater than end time.!';
            } else if (element.startTime === 'EXCLUDE' && element.endTime === 'EXCLUDE') {
              alreadyExcluded = true;
              if (!matchedFormArr.includes(element.id)) {
                matchedFormArr.push(element.id);
              }
              this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Day already Excluded';
            }
            else {
              if (this.dayPartValues) {
                this.dayPartValues.forEach((element, index) => {
                  if (element.id !== formId && element.days.includes(daySelected.name)) {
                    if (element.startTime === 'EXCLUDE' && element.endTime === 'EXCLUDE') {
                      alreadyExcluded = false;
                      if (!matchedFormArr.includes(element.id)) {
                        matchedFormArr.push(element.id);
                      }
                      this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Day already Excluded';
                    }
                    if (formValue.startTime >= element.startTime && formValue.endTime <= element.endTime &&
                      element.startTime !== 'EXCLUDE' && element.endTime !== 'EXCLUDE') {

                      found = true;
                      if (!matchedFormArr.includes(element.id)) {
                        matchedFormArr.push(element.id);
                      }
                      this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Time already selected.!';
                    }
                    if (formValue.startTime <= element.startTime && formValue.endTime <= element.endTime && formValue.endTime > element.startTime) {

                      found = true;
                      if (!matchedFormArr.includes(element.id)) {
                        matchedFormArr.push(element.id);
                      }
                      this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Time already selected.!';
                    }
                    if (formValue.startTime >= element.startTime && formValue.endTime >= element.endTime && formValue.startTime < element.endTime) {

                      found = true;
                      if (!matchedFormArr.includes(element.id)) {
                        matchedFormArr.push(element.id);
                      }
                      this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Time already selected.!';
                    }
                    if (formValue.startTime <= element.startTime && formValue.endTime >= element.endTime) {

                      found = true;
                      if (!matchedFormArr.includes(element.id)) {
                        matchedFormArr.push(element.id);
                      }
                      this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Time already selected.!';
                    }
                  }
                });
              }
            }
          }
        });
      }
      if (alreadyExcluded) {
        this.deadLockError = true;
        this.excludeTimeIdArr.forEach((element, index) => {
          if (matchedFormArr.includes(element.id)) {
            this.excludeTimeIdArr[index]['errorMessage'] = 'Day already Excluded';
          } else {
            if (this.excludeTimeIdArr[index]['errorMessage'] !== '!' && this.excludeTimeIdArr[index].id !== formId) {
              this.excludeTimeIdArr[index]['errorMessage'] = '';
            }
          }
          if (element.id !== formId) {
            this.excludeTimeIdArr[index]['disable'] = true;
          }
          if (!this.dayPartValues[id].days.includes(daySelected.name)) {
            this.dayPartValues[id].days.push(daySelected.name);
          }
        });
      }
      if (found) {
        this.deadLockError = true;
        this.excludeTimeIdArr.forEach((element, index) => {
          if (matchedFormArr.includes(element.id)) {

            this.excludeTimeIdArr[index]['errorMessage'] = 'Time already selected.!';
          } else {
            if (this.excludeTimeIdArr[index]['errorMessage'] === 'Time already selected.!' && this.excludeTimeIdArr[index].id !== formId) {
              this.excludeTimeIdArr[index]['errorMessage'] = '';
            }
          }
          if (element.id !== formId) {
            this.excludeTimeIdArr[index]['disable'] = true;
          }
          if (!this.dayPartValues[id].days.includes(daySelected.name)) {
            this.dayPartValues[id].days.push(daySelected.name);
          }
        });
      }
      if (!found) {
        if (formValue.startTime === formValue.endTime) {
          if (!this.dayPartValues[id].days.includes(daySelected.name)) {
            this.dayPartValues[id].days.push(daySelected.name);
            this.excludeTimeIdArr[formIndex]['errorMessage'] = 'start and end time cannot be same.!';
          }
        } else if (formValue.startTime > formValue.endTime) {
          if (!this.dayPartValues[id].days.includes(daySelected.name)) {
            this.dayPartValues[id].days.push(daySelected.name);
            this.excludeTimeIdArr[formIndex]['errorMessage'] = 'start time cannot be less than end time.!';
          }
          else if (formValue.endTime < formValue.startTime) {
            if (!this.dayPartValues[id].days.includes(daySelected.name)) {
              this.dayPartValues[id].days.push(daySelected.name);
              this.excludeTimeIdArr[formIndex]['errorMessage'] = 'end time cannot be greater than end time.!';
            }
          }
        }

        else {
          if (this.excludeTimeIdArr[formIndex] && this.excludeTimeIdArr[formIndex]['errorMessage'] !== 'Time already selected.!') {
            this.excludeTimeIdArr[formIndex]['errorMessage'] = '';
            this.deadLockError = false;
            this.deadLockErrorMessage = '';
          }
          this.excludeTimeIdArr.forEach((element, index) => {
            if (element.id !== formId) {
              this.excludeTimeIdArr[index]['disable'] = false;
              if (this.excludeTimeIdArr[index]['errorMessage'] === 'Time already selected.!') {
                this.excludeTimeIdArr[index]['errorMessage'] = '';
              }
            };
          });
          if (this.dayPartValues[id] && !this.dayPartValues[id].days.includes(daySelected.name)) {
            this.dayPartValues[id].days.push(daySelected.name);
          }
        }
      }

    } else {
      let indexFound = false;
      let matchedFormArr = [];
      let dayArr = [];
      dayArr = formValue.days;
      dayArr.filter(day => {
        this.dayPartValues.forEach((element, index) => {
          if (element.days.includes(day.name) && element.id !== formId) {
            indexFound = true;
            if (!matchedFormArr.includes(element.id)) {
              matchedFormArr.push(element.id);
            }
            this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Days already selected and cannot be excluded';
          }
        });
      });
      this.dayPartValues.forEach((element, index) => {
        if (element.days.includes(daySelected.name)) {
          indexFound = true;
          matchedFormArr.push(element.id);
          this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Days already selected and cannot be excluded';
        }
      });
      if (indexFound) {
        matchedFormArr.push(formId);
        this.deadLockError = true;
        this.excludeTimeIdArr.forEach((element, index) => {
          if (matchedFormArr.includes(element.id)) {
            this.excludeTimeIdArr[index]['errorMessage'] = 'Days already selected and cannot be excluded';
          } else {
            if (this.excludeTimeIdArr[index]['errorMessage'] === 'Days already selected and cannot be excluded') {
              this.excludeTimeIdArr[index]['errorMessage'] = '';
            }
          }
          if (element.id !== formId) {
            this.excludeTimeIdArr[index]['disable'] = true;
          }
          if (!this.dayPartValues[id].days.includes(daySelected.name)) {
            this.dayPartValues[id].days.push(daySelected.name);
          }
        });

      }
      if (!indexFound) {
        this.excludeTimeIdArr.forEach((element, index) => {
          if (element.id !== formId) {
            this.excludeTimeIdArr[index]['disable'] = false;
            if (this.excludeTimeIdArr[index]['errorMessage'] === 'Days already selected and cannot be excluded') {
              this.excludeTimeIdArr[index]['errorMessage'] = '';
            }
          };
        });
        this.excludeTimeIdArr[formIndex]['errorMessage'] = '';
        this.deadLockError = false;
        this.deadLockErrorMessage = '';
        if (!this.dayPartValues[id].days.includes(daySelected.name)) {
          this.dayPartValues[id].days.push(daySelected.name);
        }


      }
    }
    if (!this.dayPartValues[id].days.includes(daySelected.name)) {
      this.dayPartValues[id].days.push(daySelected.name);
    }
    this.dayTimeValues.emit(this.dayPartValues);
  }

  getTimeSelected(value) {
    let timeSelected = value[0];
    let formId = value[2].id;
    let formKey = value[1];
    const formIndex = this.excludeTimeIdArr.findIndex(o => o.id === formId);
    const id = this.dayPartValues.findIndex(o => o.id === formId);
    let formValue = value[2].value;
    let found = false;
    const days = this.dayPartValues[id].days;
    let matchedFormArr = [];
    if (timeSelected !== 'EXCLUDE' && formValue.startTime !== 'EXCLUDE' && formValue.endTime !== 'EXCLUDE') {
      if (formKey === 'startTime') {
        if (timeSelected.getTime() === formValue['endTime'].getTime()) {

          this.excludeTimeIdArr[formIndex]['errorMessage'] = 'start Time cannot be equal to end Time!';
        }
        else if (timeSelected > formValue['endTime']) {

          // this.form.controls[this.formArrayName].setErrors({'incorrect': true});

          this.excludeTimeIdArr[formIndex]['errorMessage'] = 'start Time should be less than end Time!';
          this.isInvalid.emit(true);
        } else {
          this.excludeTimeIdArr[formIndex]['errorMessage'] = '';
          if (days.length === 0) {

            this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Select days.!';
          } else {

            if (this.dayPartValues) {
              this.dayPartValues.forEach((element, index) => {

                if (element.id !== formId) {

                  days.map(day => {

                    if (element.days.includes(day)) {
                      if (timeSelected >= element.startTime && formValue.endTime <= element.endTime) {

                        found = true;
                        if (!matchedFormArr.includes(element.id)) {
                          matchedFormArr.push(element.id);
                        }
                        this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Time already selected.!';
                      }
                      if (timeSelected <= element.startTime && formValue.endTime <= element.endTime && formValue.endTime > element.startTime) {

                        found = true; if (!matchedFormArr.includes(element.id)) {
                          matchedFormArr.push(element.id);
                        } matchedFormArr.push(element.id);
                        this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Time already selected.!';
                      }
                      if (timeSelected >= element.startTime && formValue.endTime >= element.endTime && timeSelected < element.endTime) {

                        found = true;
                        if (!matchedFormArr.includes(element.id)) {
                          matchedFormArr.push(element.id);
                        }
                        this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Time already selected.!';
                      }
                      if (timeSelected <= element.startTime && formValue.endTime >= element.endTime) {

                        found = true;
                        if (!matchedFormArr.includes(element.id)) {
                          matchedFormArr.push(element.id);
                        }
                        this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Time already selected.!';
                      }
                    }
                  });
                }
              });
              if (found) {
                this.deadLockError = true;
                this.excludeTimeIdArr.forEach((element, index) => {

                  if (matchedFormArr.includes(element.id)) {
                    this.excludeTimeIdArr[index]['errorMessage'] = 'Time already selected.!';
                  } else {
                    if (this.excludeTimeIdArr[index]['errorMessage'] === 'Time already selected.!' && this.excludeTimeIdArr[index].id !== formId) {
                      this.excludeTimeIdArr[index]['errorMessage'] = '';
                    }
                  }
                  if (element.id !== formId) {
                    this.excludeTimeIdArr[index]['disable'] = true;
                  }
                });
              }
              if (!found) {
                this.excludeTimeIdArr.forEach((element, index) => {
                  if (element.id !== formId) {
                    this.excludeTimeIdArr[index]['disable'] = false;
                    if (this.excludeTimeIdArr[index]['errorMessage'] === 'Time already selected.!') {
                      this.excludeTimeIdArr[index]['errorMessage'] = '';
                    }
                  }
                })
                this.excludeTimeIdArr[formIndex]['errorMessage'] = '';
                this.isInvalid.emit(false);
                this.dayPartValues[id].startTime = timeSelected;
                this.deadLockError = false;
                this.deadLockErrorMessage = '';
              }
            }
          }
        }

        this.dayPartValues[id].startTime = timeSelected;
      } else {
        if (timeSelected.getTime() === formValue['startTime'].getTime()) {
          this.excludeTimeIdArr[formIndex]['errorMessage'] = 'start Time cannot be equal to end Time!';
        } else if (timeSelected < formValue['startTime']) {
          this.excludeTimeIdArr[formIndex]['errorMessage'] = 'end Time should be greater than end Time!';
        } else {
          this.excludeTimeIdArr[formIndex]['errorMessage'] = '';
          if (days.length === 0) {
            //this.excludeTimeIdArr[formIndex]['errorMessage']  = 'Select days.!';
          } else {
            this.excludeTimeIdArr[formIndex]['errorMessage'] = '';
            if (this.dayPartValues) {
              this.dayPartValues.forEach((element, index) => {
                if (element.id !== formId) {
                  days.map(day => {
                    if (element.days.includes(day)) {
                      if (formValue.startTime >= element.startTime && timeSelected <= element.endTime) {
                        found = true;
                        if (!matchedFormArr.includes(element.id)) {
                          matchedFormArr.push(element.id);
                        }
                        this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Time already selected.!';
                      }
                      if (formValue.startTime <= element.startTime && timeSelected <= element.endTime && timeSelected > element.startTime) {
                        found = true;
                        if (!matchedFormArr.includes(element.id)) {
                          matchedFormArr.push(element.id);
                        }
                        this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Time already selected.!';
                      }
                      if (formValue.startTime >= element.startTime && timeSelected >= element.endTime && formValue.startTime < element.endTime) {
                        found = true;
                        if (!matchedFormArr.includes(element.id)) {
                          matchedFormArr.push(element.id);
                        }
                        this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Time already selected.!';
                      }
                      if (formValue.startTime <= element.startTime && timeSelected >= element.endTime) {
                        found = true;
                        if (!matchedFormArr.includes(element.id)) {
                          matchedFormArr.push(element.id);
                        }
                        this.excludeTimeIdArr[formIndex]['errorMessage'] = 'Time already selected.!';
                      }
                    }
                  });
                }
              });
              if (found) {
                this.deadLockError = true;
                this.excludeTimeIdArr.forEach((element, index) => {
                  if (matchedFormArr.includes(element.id)) {
                    this.excludeTimeIdArr[index]['errorMessage'] = 'Time already selected.!';
                  } else {
                    if (this.excludeTimeIdArr[index]['errorMessage'] === 'Time already selected.!' && this.excludeTimeIdArr[index].id !== formId) {
                      this.excludeTimeIdArr[index]['errorMessage'] = '';
                    }
                  }
                  if (element.id !== formId) {
                    this.excludeTimeIdArr[index]['disable'] = true;
                  }
                });
              }
              if (!found) {
                this.excludeTimeIdArr.forEach((element, index) => {
                  if (element.id !== formId) {
                    this.excludeTimeIdArr[index]['disable'] = false;
                    if (this.excludeTimeIdArr[index]['errorMessage'] === 'Time already selected.!') {
                      this.excludeTimeIdArr[index]['errorMessage'] = '';
                    }
                  }
                });
                this.excludeTimeIdArr[formIndex]['errorMessage'] = '';
                this.dayPartValues[id].endTime = timeSelected;
                this.deadLockError = false;
                this.deadLockErrorMessage = '';
              }
            }
          }
        }
        this.dayPartValues[id].endTime = timeSelected;
      }
    }
    this.dayTimeValues.emit(this.dayPartValues);
  }

  removeMessageError(formId) {
    this.excludeTimeIdArr.forEach((element, index) => {
      if (element.id !== formId) {
        this.excludeTimeIdArr[index]['disable'] = false;
        if (this.excludeTimeIdArr[index]['errorMessage'] !== '') {
          this.excludeTimeIdArr[index]['errorMessage'] = '';
        }
      }
    });
  }


  getDayRemovedInfo(value) {
    let dayRemovedName = value[0];
    let formId = value[1].id;
    const formIndex = this.excludeTimeIdArr.findIndex(o => o.id === formId);
    const id = this.dayPartValues.findIndex(o => o.id === formId);
    let found = false;
    let matchedFormArr = [];
    let daysLeft = this.dayPartValues[id].days.filter(o => o !== dayRemovedName);
    if (this.deadLockError) {
      this.dayPartValues.forEach((element) => {
        if (element.id !== formId) {
          if (element.days.includes(dayRemovedName)) {
            matchedFormArr.push(element.id);
            found = true;
          }
        }
      });
      if (found) {
        let itemDeadlock = false;
        let itemDeadlockArr = [];
        let itemDeadlockIndex = [];
        this.excludeTimeIdArr.forEach((element, index) => {
          if (matchedFormArr.includes(element.id) && this.excludeTimeIdArr[index]['errorMessage'] === 'Time already selected.!'
            || this.excludeTimeIdArr[index]['errorMessage'] === 'Days already selected and cannot be excluded') {
            itemDeadlock = true;
            itemDeadlockArr.push(element.id);
            itemDeadlockIndex.push(index);
          }
        });
        if (daysLeft.length === 0) {
          const dayIndex = this.dayPartValues[id].days.findIndex(o => o === dayRemovedName);
          this.dayPartValues[id].days.splice(dayIndex, 1);
          itemDeadlockIndex.map(index => {
            this.excludeTimeIdArr[index].errorMessage = '';
          });
          this.excludeTimeIdArr[formIndex].errorMessage = '';
          this.deadLockError = false;
          this.deadLockErrorMessage = '';
        } else {
          if (itemDeadlock) {
            let remItemDeadlock = false;
            daysLeft.map(day => {
              itemDeadlockArr.map(item => {
                let itemIndex = this.dayPartValues.findIndex(o => o.id === item);
                if (this.dayPartValues[itemIndex].days.includes(day) && itemIndex !== id) {
                  remItemDeadlock = true;
                }
              });
            });
            if (remItemDeadlock) {
              const dayIndex = this.dayPartValues[id].days.findIndex(o => o === dayRemovedName);
              this.dayPartValues[id].days.splice(dayIndex, 1);
            }
            if (!remItemDeadlock) {
              const dayIndex = this.dayPartValues[id].days.findIndex(o => o === dayRemovedName);
              this.dayPartValues[id].days.splice(dayIndex, 1);
              itemDeadlockIndex.map(index => {
                this.excludeTimeIdArr[index].errorMessage = '';
              });
              this.excludeTimeIdArr[formIndex].errorMessage = '';
              this.deadLockError = false;
              this.deadLockErrorMessage = '';
              this.removeMessageError(formId);
            }
          }
          if (!itemDeadlock) {
            const dayIndex = this.dayPartValues[id].days.findIndex(o => o === dayRemovedName);
            this.dayPartValues[id].days.splice(dayIndex, 1);
            this.removeMessageError(formId);
          }
        }

      }
      if (!found) {
        const dayIndex = this.dayPartValues[id].days.findIndex(o => o === dayRemovedName);
        this.dayPartValues[id].days.splice(dayIndex, 1);
        this.removeMessageError(formId);
      }

    } else {
      this.dayPartValues.forEach((element) => {
        if (element.id === formId) {
          const dayIndex = element.days.findIndex(o => o === dayRemovedName);
          element.days.splice(dayIndex, 1);
          this.excludeTimeIdArr[formIndex].errorMessage = '';
          this.deadLockError = false;
          this.deadLockErrorMessage = '';
        }
      });

    }
    this.dayTimeValues.emit(this.dayPartValues);
  }

}
