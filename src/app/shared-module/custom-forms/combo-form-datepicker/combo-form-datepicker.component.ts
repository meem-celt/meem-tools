import { Component, OnInit, Input } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FormGroup } from '@angular/forms';
import { toDate, sub, startOfWeek, startOfMonth } from 'date-fns';

@Component({
  selector: 'app-combo-form-datepicker',
  templateUrl: './combo-form-datepicker.component.html',
  styleUrls: ['./combo-form-datepicker.component.scss']
})
export class ComboFormDatepickerComponent {

  @Input() fields: any;
  @Input() form: FormGroup;

  showDropDown = false;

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

  datepickerOption = this.datepickerOptions[0];

  constructor(private dataShare: DataShareService) { 
  }


  closeable(event) {
    this.dataShare.toggleIsDirectiveClose(event);
  }

  onChange(option) {
    this.datepickerOption = option;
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
