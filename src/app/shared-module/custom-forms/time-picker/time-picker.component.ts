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
  options = [{'name': 'AM'},{'name': 'PM'}];
  show = false;
  period = 'AM';
  hours = '';
  minutes = '';
  disable = false;
  constructor() { }

  ngOnInit() {
    if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value !== '' ) {
      const timeValue = this.form.controls[this.fields.key].value;
      if( timeValue !== 'EXCLUDE') {
        this.setTime(timeValue);
      } else {
        if(this.fields.key === 'startTime') {
          this.setHours(0);
          this.setMinutes('0');
        } else {
          this.setHours(0);
          this.setMinutes('0');
        }
        this.disable = true;
        this.form.disable();
      }
    } else {
     // this.setDefaultTime();
     
    }
    
}

  ngAfterViewInit() {
    this.form.controls[this.fields.key].valueChanges.subscribe(result => {
      if(result === 'EXCLUDE') {
        this.disable = true;
        if(this.fields.key === 'startTime') {
          this.setHours(0);
          this.setMinutes('0');
        } else {
          this.setHours(0);
          this.setMinutes('0');
        }
      } else {
        this.disable = false;
      }
       let timeArr = [result,this.fields.key];
       this.timeChange.emit(timeArr);
     });
  }


  setTime(timeValue) {
    this.form.controls[this.fields.key].setValue(timeValue); 
    const hours = timeValue.getHours();
    const minutes  = timeValue.getMinutes();

    this.setHours(hours.toString());
    this.setMinutes(minutes.toString());   
  }
  
  setDefaultTime() {
    this.times.setHours(0);
    this.times.setMinutes(0);
    this.form.controls[this.fields.key].setValue(this.times);
  }

  setValue(opt){
    this.period = opt.name
    this.show = false;
  }

  setHours(value) {
    let hours = parseInt(value);
    if(hours >= 0 && hours<= 12) {
      if(hours < 10 && hours > 0 ){
        this.hours = value.includes('0') ? value :'0'.concat(value);
      } else if(hours === 0) {
        this.hours = '0'.concat(value);
      }
       else {
        this.hours = value;
      }
    } else if(hours > 12 && hours <= 24) {
      const hours = value - 12;
      if(hours < 10 ){
        this.hours = '0'.concat(hours.toString());
      } else {
        this.hours = value.toString();
      }
      this.period = 'PM';
    }
    else if( hours > 24 ) {
      this.hours = '12';
    } else if(value  == '00') {
      this.hours = '00';
      this.period = 'AM';
    }
  }

  setMinutes(value) {
    if(value) {
      let minutes = parseInt(value);
      const quotient = Math.floor(minutes / 15);
      const remainder = minutes % 15;
      if(quotient > 4) {
        this.minutes = '60';
      } else {
        if(remainder > 7 ) {
          this.minutes = (15*(quotient+1)).toString();
        } else {
          if(quotient === 0) {
            this.minutes = '00';
          } else {
            this.minutes = (15*(quotient)).toString();
          }
        }
      }
    }

  }

  isSelect(name) {
    if (name === this.period) {
      return true;
    }
    return false;
  }

}
