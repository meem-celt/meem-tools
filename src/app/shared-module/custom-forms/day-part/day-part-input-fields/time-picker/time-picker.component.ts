import { Component, OnInit, Input, EventEmitter, Output, ChangeDetectorRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-time-picker',
  templateUrl: './time-picker.component.html',
  styleUrls: ['./time-picker.component.scss']
})
export class TimePickerComponent implements OnInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  time ;
  times :Date = new Date();
  @Output() timeChange = new EventEmitter();
  allowMouseWheel = false;
  options = [{'name': 'AM'},{'name': 'PM'}];
  minuteOptions = [{'name': '00'},{'name': '15'},{'name': '30'},{'name': '45'}];
  show = false;
  showMinDropdown = false;
  period = 'AM';
  hours = '';
  minutes = '';
  disable = false;
  isError = false;
  constructor(private cdr : ChangeDetectorRef) { }

  ngOnInit() {
    if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value !== '' ) {
      const timeValue = this.form.controls[this.fields.key].value;
      if( timeValue !== 'EXCLUDE') {
        this.setTime(timeValue);
      } else {
        this.setHours(0);
        this.setMinutes(0);
        this.disable = true;
        this.form.disable();
      }
    } else {
     this.setHours(0);
     this.setMinutes(0);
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
          this.setHours(0);
          this.setMinutes(0);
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
    if(hours >= 0 && hours < 24) {
      if(hours < 10 && hours > 0 ){
        this.hours = value.includes('0')  ? value :'0'.concat(value);
      } else if(hours === 0 ) {
        this.hours = value === '00' ? value: '0'.concat(value);
      }
       else {
        this.hours = value;
      }
    } else if( hours >= 24 ) {
      this.hours = '23';
    } else if(value  == '00') {
      this.hours = '00';
    }
    this.setFormValue(value);
  }

  setHourOnkeyPressed(value) {
    let hours = parseInt(value);
    if (hours >= 0 && hours < 24) {
      this.hours = value;
    } else if (hours >= 24) {
      this.hours = '23';
    }
    this.setFormValue(value);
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
 
  setFormValue(value) {
    if(this.form.controls[this.fields.key].value !== 'EXCLUDE') {
      let time: Date = new Date();
      if(value > 12 && value < 24) {
        time.setHours(parseInt(value));
      } else {
        time.setHours(parseInt(this.hours));
      }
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

  setHour(val) {
    if (val >= 0 && val <= 23) {
      if (val < 10 && val > 0) {
        this.hours = '0'.concat(val);
      } else {
        this.hours = val;
      }
    }
  }

  setHourOnUpDownkeyPressed(val, event) {
    if (event.key === 'ArrowUp') {
      if (parseInt(val) < 23) {
        val = parseInt(val) + 1;
        this.setHour(val);
      } else {
        this.hours = '00';
      }
    } else if (event.key === 'ArrowDown') {
      if (parseInt(val) <= 23) {
        val = parseInt(val) - 1;
        if (val > 0 && val <= 23) {
          this.setHour(val);
        } else if (val === 0) {
          this.hours = '00';
        } else {
          this.hours = '23';
        }
      }
    }
    this.setFormValue(this.hours);
  }
}
