import { Component, Input, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import * as moment from 'moment';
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
  date_range_value = [];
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

  constructor(private dataShare: DataShareService) { }

  ngOnInit() {}

  closeable(event) {
    this.dataShare.toggleIsDirectiveClose(event);
  }

  onInlastChange(option) {
    this.inlastOption = option;
    switch(this.inlastOption.value) {
      case 'day':
        this.date_range_value[1] = moment().toDate();
        this.date_range_value[0] = moment().subtract(this.inlast_input_value, 'd').toDate();
        this.date_range_value = this.date_range_value.slice();
        break;
      case 'week':
        this.date_range_value[1] = moment().toDate();
        this.date_range_value[0] = moment().subtract(this.inlast_input_value, 'w').toDate();
        this.date_range_value = this.date_range_value.slice();
        break;
      case 'month':
        this.date_range_value[1] = moment().toDate();
        this.date_range_value[0] = moment().subtract(this.inlast_input_value, 'm').toDate();
        this.date_range_value = this.date_range_value.slice();
        break;
      default:
        break;
    }
  }

  onChange(option) {
    this.datepickerOption = option;
    switch(this.datepickerOption.value) {
      case 'today':
        this.daterange = false;
        this.date_value = moment().toDate();
        this.hideDatepicker = true;
        break;
      case 'yesterday':
        this.daterange = false;
        this.date_value = moment().subtract(1, 'd').toDate();
        this.hideDatepicker = true;
        break;
      case 'between':
        this.daterange = true;
        this.date_range_value[1] = moment().toDate();
        this.date_range_value[0] = moment().startOf('week').toDate();
        this.date_range_value = this.date_range_value.slice();
        this.hideDatepicker = false;
        break;
      case 'week':
        this.daterange = true;
        this.date_range_value[1] = moment().toDate();
        this.date_range_value[0] = moment().startOf('week').toDate();
        this.date_range_value = this.date_range_value.slice();
        this.hideDatepicker = true;
        break;
      case 'month':
        this.daterange = true;
        this.date_range_value[1] = moment().toDate();
        this.date_range_value[0] = moment().startOf('month').toDate();
        this.date_range_value = this.date_range_value.slice();
        this.hideDatepicker = true;
        break;
      case 'on':
        this.date_value = moment().toDate();
        this.daterange = false;
        this.hideDatepicker = false;
        break;
      default:
        this.daterange = true;
    }
  }

}
