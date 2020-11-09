import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { toDate, startOfWeek, startOfMonth, sub } from 'date-fns';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-combo-datepicker',
  templateUrl: './combo-datepicker.component.html',
  styleUrls: ['./combo-datepicker.component.scss']
})
export class ComboDatepickerComponent implements OnInit {

  @Input() fields: any;
  @Input() form: FormGroup;

  showDropDown = false;
  showDropDown1 = false;

  daterange: boolean = false;
  hideDatepicker: boolean = true;
  date_value = new Date();
  date_range_value = [new Date(), new Date()];
  datepickerOptions = [
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'inlast', label: 'In The Last' },
    { value: 'on', label: 'On' },
    { value: 'between', label: 'Between' },    
  ];
  inlast_input_value = 0;
  inlastOptions = [
    { value: 'day', label: 'Days' },
    { value: 'week', label: 'Weeks' },
    { value: 'month', label: 'Months' } 
  ]

  inlastOption = this.inlastOptions[0];
  datepickerOption = this.datepickerOptions[0];

  constructor(private dataShare: DataShareService) { 
  }

  ngOnInit() {
  }

  ngAfterViewInit() {
    this.dataShare.getDropDownStateForFilter().subscribe(res => {
    if(res){
      this.showDropDown = false;
      this.showDropDown1 = false;
    }
   });
  }

  closeable(event) {
    this.dataShare.toggleIsDirectiveClose(event);
  }

  onInlastChange(option) {
    this.date_range_value = [new Date(), new Date()];
    this.inlastOption = option;
    switch(this.inlastOption.value) {
      case 'day':
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(sub(this.date_range_value[0], { days: this.inlast_input_value }));
        this.date_range_value = this.date_range_value.slice();
        break;
      case 'week':
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(sub(this.date_range_value[0], { weeks: this.inlast_input_value }));
        this.date_range_value = this.date_range_value.slice();
        break;
      case 'month':
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(sub(this.date_range_value[0], { months: this.inlast_input_value }));
        this.date_range_value = this.date_range_value.slice();
        break;
      default:
        break;
    }
    this.daterange = true;
    this.hideDatepicker = true;
    this.date_range_value = this.date_range_value.slice();
  }

  onInLastInputChange(event) {
    this.inlast_input_value = event.target.value;
    this.onInlastChange(this.inlastOption);
  }

  onChange(option) {
    this.datepickerOption = option;

    // Reset dates
    this.date_value = new Date();
    this.date_range_value = [new Date(), new Date()];

    switch(this.datepickerOption.value) {
      case 'today':
        this.daterange = false;
        this.date_value = toDate(this.date_value);
        this.hideDatepicker = true;
        break;
      case 'yesterday':
        this.daterange = false;
        this.date_value = toDate(sub(this.date_value, { days: 1 }));
        this.hideDatepicker = true;
        break;
      case 'between':
        this.daterange = true;
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(startOfWeek(this.date_range_value[0]));
        this.date_range_value = this.date_range_value.slice();
        this.hideDatepicker = false;
        break;
      case 'week':
        this.daterange = true;
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(startOfWeek(this.date_range_value[0]));
        this.date_range_value = this.date_range_value.slice();
        this.hideDatepicker = true;
        break;
      case 'month':
        this.daterange = true;
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(startOfMonth(this.date_range_value[0]));
        this.date_range_value = this.date_range_value.slice();
        this.hideDatepicker = true;
        break;
      case 'on':
        this.date_value = toDate(this.date_value);
        this.daterange = false;
        this.hideDatepicker = false;
        break;
      default:
        this.daterange = true;
    }
  }
}