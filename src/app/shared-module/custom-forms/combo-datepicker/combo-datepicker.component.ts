import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { toDate, startOfWeek, startOfMonth, sub, add, endOfMonth } from 'date-fns/esm';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-combo-datepicker',
  templateUrl: './combo-datepicker.component.html',
  styleUrls: ['./combo-datepicker.component.scss']
})
export class ComboDatepickerComponent implements OnInit {

  @Input() fields: any;
  @Input() form: UntypedFormGroup;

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
  placeholder = "Please select a filter";

  inlastOption = this.inlastOptions[0];
  datepickerOption = { value: '', label: '' };
  formValue;

  constructor(private dataShare: DataShareService) {
  }

  ngOnInit() {
  }

  ngAfterViewInit() {
    if(this.fields?.metaData?.['datepickerOptions']) {
      this.datepickerOptions = this.fields.metaData['datepickerOptions'];
    }
    this.dataShare.getDropDownStateForFilter().subscribe(res => {
      if (res) {
        this.showDropDown = false;
        this.showDropDown1 = false;
      }
    });

    this.form.controls[this.fields.key].valueChanges.subscribe(res => {
      if (res === null) {
        this.datepickerOption = { value: '', label: '' };
        this.hideDatepicker = true;
      }
    });
  }

  closeable(event) {
    this.dataShare.toggleIsDirectiveClose(event);
  }

  onInlastChange(option) {
    this.date_range_value = [new Date(), new Date()];
    this.inlastOption = option;
    switch (this.inlastOption.value) {
      case 'day':
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(sub(this.date_range_value[0], { days: this.inlast_input_value }));
        this.date_range_value = this.date_range_value.slice();
        this.formValue = this.getFormValue(this.date_range_value);
        break;
      case 'week':
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(sub(this.date_range_value[0], { weeks: this.inlast_input_value }));
        this.date_range_value = this.date_range_value.slice();
        this.formValue = this.getFormValue(this.date_range_value);
        break;
      case 'month':
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(sub(this.date_range_value[0], { months: this.inlast_input_value }));
        this.date_range_value = this.date_range_value.slice();
        this.formValue = this.getFormValue(this.date_range_value);
        break;
      default:
        break;
    }
    this.daterange = true;
    this.hideDatepicker = true;
    this.date_range_value = this.date_range_value.slice();

    if (this.fields.metaData && this.fields.metaData.date_time_filter && this.formValue && this.formValue.indexOf(',') > -1) {
      this.formValue = this.formValue.split(',').map(el => { if (!el.includes('T00:00:00')) { el = el.concat("T00:00:00") }; return el }).join(', ');
    }
    this.form.controls[this.fields.key].setValue(this.formValue);
  }

  onInLastInputChange(event) {
    if (event.target.value >= 0) {
      this.inlast_input_value = event.target.value;
      this.onInlastChange(this.inlastOption);
    }
  }

  onChange(option) {
    this.datepickerOption = option;

    // Reset dates
    this.date_value = new Date();
    this.date_range_value = [new Date(), new Date()];

    switch (this.datepickerOption && this.datepickerOption['value']) {
      case 'today':
        this.daterange = false;
        this.date_value = toDate(this.date_value);
        this.formValue = new Date(this.date_value.getTime() - this.date_value.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
        this.hideDatepicker = true;
        break;
      case 'tomorrow':
        this.daterange = false;
        this.date_value = toDate(add(this.date_value, { days: 1 }));
        this.formValue = new Date(this.date_value.getTime() - this.date_value.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
        this.hideDatepicker = true;
        break;  
      case 'yesterday':
        this.daterange = false;
        this.date_value = toDate(sub(this.date_value, { days: 1 }));
        this.formValue = new Date(this.date_value.getTime() - this.date_value.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
        this.hideDatepicker = true;
        break;
      case 'between':
        this.daterange = true;
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(startOfWeek(this.date_range_value[0]));
        this.date_range_value = this.date_range_value.slice();
        this.formValue = this.getFormValue(this.date_range_value);
        this.hideDatepicker = false;
        break;
      case 'week':
        this.daterange = true;
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(startOfWeek(this.date_range_value[0]));
        this.date_range_value = this.date_range_value.slice();
        this.formValue = this.getFormValue(this.date_range_value);
        this.hideDatepicker = true;
        break;
      case 'month':
        this.daterange = true;
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(startOfMonth(this.date_range_value[0]));
        this.date_range_value = this.date_range_value.slice();
        this.formValue = new Date(this.date_range_value[0].getTime() - this.date_range_value[0].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0] + "," + new Date(endOfMonth(this.date_range_value[1]).getTime() - endOfMonth(this.date_range_value[1]).getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0]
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

    if (this.fields.metaData && this.fields.metaData.date_time_filter && this.formValue && this.formValue.indexOf(',') > -1) {
      this.formValue = this.formValue.split(',').map(el => { if (!el.includes('T00:00:00')) { el = el.concat("T00:00:00") }; return el }).join(', ');
    }
    this.form.controls[this.fields.key].setValue(this.formValue);
  }

  getFormValue(date_range) {
    return new Date(date_range[0].getTime() - date_range[0].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0] + "," + new Date(date_range[1].getTime() - date_range[1].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
  }
}