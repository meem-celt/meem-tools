import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormControl, FormArray } from '@angular/forms';

@Component({
  selector: 'app-time-picker',
  templateUrl: './time-picker.component.html',
  styleUrls: ['./time-picker.component.scss']
})
export class TimePickerComponent implements OnInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  time ;
  times :Date = new Date();
  @Output() timeChange = new EventEmitter();
  allowMouseWheel = false;
  constructor() { }

  ngOnInit() {
    if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value !== '' ) {
      const timeValue = this.form.controls[this.fields.key].value;
      if( timeValue !== 'EXCLUDE') {
        this.setTime(timeValue);
      } else {
         this.disableTime();
      }
    } else {
      this.setDefaultTime();
     
    }
    
}

  ngAfterViewInit() {
    this.form.controls[this.fields.key].valueChanges.subscribe(result => {
      let timeArr = [result,this.fields.key];
      this.timeChange.emit(timeArr);
     });
  }

  disableTime() {
    this.times.setHours(0);
    this.times.setMinutes(0);
    this.form.controls[this.fields.key].setValue(this.times);
    this.form.disable();
  } 

  setTime(timeValue) {
    this.form.controls[this.fields.key].setValue(timeValue);    
  }
  
  setDefaultTime() {
    this.times.setHours(0);
    this.times.setMinutes(0);
    this.form.controls[this.fields.key].setValue(this.times);
  }
}
