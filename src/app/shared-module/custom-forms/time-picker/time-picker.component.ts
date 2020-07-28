import { Component, OnInit, Input, EventEmitter, Output, ChangeDetectorRef } from '@angular/core';
import { FormGroup, FormControl, FormArray } from '@angular/forms';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';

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
  minuteOptions = [{'name': '00'},{'name': '15'},{'name': '45'},{'name': '60'}];
  show = false;
  showMinDropdown = false;
  period = 'AM';
  hours = '';
  minutes = '';
  disable = false;
  isError = false;
  constructor(private cdr : ChangeDetectorRef, private snackBar: SnackbarService) { }

  ngOnInit() {
    if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value !== '' ) {
      const timeValue = this.form.controls[this.fields.key].value;
      if( timeValue !== 'EXCLUDE') {
        this.setTime(timeValue);
      } else {
        if(this.fields.key === 'startTime') {
          this.setHours(0);
          this.setMinutes(0);
        } else {
          this.setHours(0);
          this.setMinutes(15);
        }
        this.disable = true;
        this.form.disable();
      }
    } else {
      if(this.fields.key === 'startTime') {
        this.setHours(0);
        this.setMinutes(0);
      } else {
        this.setHours(0);
        this.setMinutes(15);
      }
     this.disable = true;
     this.form.controls[this.fields.key].setValue('EXCLUDE');
     this.form.controls['days'].setValue([]);
     this.cdr.detectChanges();
     
     this.form.disable();
     
     }
    
}

  ngAfterViewInit() {
    
    this.form.controls[this.fields.key].statusChanges.subscribe(res => {
      if (this.form.controls[this.fields.key]['_parent'].errorMessage) {
        this.isError = true;
      } else {
        this.isError = false;
      }
    });
     this.form.controls[this.fields.key].valueChanges.subscribe(result => {
      if(result !== 'Invalid Date') {
        if(result === 'EXCLUDE') {
          this.disable = true;
          if(this.fields.key === 'startTime') {
            this.setHours(0);
            this.setMinutes(0);
          } else {
            this.setHours(0);
            this.setMinutes(15);
          }
        } else {
          this.disable = false;
        }
         let timeArr = [result,this.fields.key];
         this.timeChange.emit(timeArr);
      }      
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
  setMinValue(opt) {
    this.setMinutes(opt.name);
    this.showMinDropdown = false;
  }

  setHours(value) {
    let hours = parseInt(value);
    if(hours >= 0 && hours<= 12) {
      if(hours < 10 && hours > 2 ){
        this.hours = value.includes('0') ? value :'0'.concat(value);
      } else if(hours === 0 ) {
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
      this.period = 'AM';
    } else if(value  == '00') {
      this.hours = '00';
      this.period = 'AM';
    }
    if(this.form.controls[this.fields.key].value !== 'EXCLUDE') {
      let time: Date = new Date();
      if(value > 12 && value <= 24) {
        time.setHours(parseInt(value));
      } else {
        time.setHours(parseInt(this.hours));
      }
      time.setMinutes(parseInt(this.minutes));
      this.form.controls[this.fields.key].setValue(time);
    }
  }

  setMinutes(value) {
    this.minutes = (value == 0) ? '00' : value.toString();

    if(this.form.controls[this.fields.key].value !== 'EXCLUDE') {
      let time: Date = new Date();
      time.setHours(parseInt(this.hours));
      time.setMinutes(parseInt(this.minutes));
      this.form.controls[this.fields.key].setValue(time);
    }
  }

  isSelect(name) {
    if (name === this.period) {
      return true;
    }
    return false;
  }
  
  isMinSelect(name) {
    if (name === this.minutes) {
      return true;
    }
    return false;
  }
}
