import { Component, Input, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UntypedFormGroup } from '@angular/forms';
import { toDate, startOfWeek, startOfMonth, startOfYear, isSameDay } from 'date-fns/esm';

@Component({
  selector: 'app-combo-form-datepicker',
  templateUrl: './combo-form-datepicker.component.html',
  styleUrls: ['./combo-form-datepicker.component.scss']
})
export class ComboFormDatepickerComponent implements AfterViewInit {

  @Input() fields: any;
  @Input() form: UntypedFormGroup;

  showDropDown = false;

  daterange: boolean = true;
  hideDatepicker: boolean = true;
  date_value = new Date();
  date_range_value = [new Date(), new Date()];
  datepickerOptions = [
    // { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'year', label: 'This Year' },
    { value: 'custom', label: 'Custom' },    
  ];

  datepickerOption = this.datepickerOptions[0];

  constructor(private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) { 
  }

  ngAfterViewInit() {
    if (this.fields.value) {
      this.datepickerOption = this.datepickerOptions[this.datepickerOptions.findIndex(el => el.value == 'custom')];
      const value = this.fields.value.split(",");
      if (value.length == 2) {
        this.daterange = true;
        this.date_range_value = [new Date(value[0]), new Date(value[1])];
        this.cdr.detectChanges();
      }
    }    

    if (this.fields?.metaData?.['defaultOption']) {
      this.onChange(this.fields.metaData['defaultOption']);
    }

    this.form.controls[this.fields.key].valueChanges.subscribe(value => {
      if (this.datepickerOption.value == 'today' && !isSameDay(new Date(value), new Date())) {
        this.datepickerOption = this.datepickerOptions[this.datepickerOptions.findIndex(el => el.value == 'custom')];
      }
    });
  }


  closeable(event) {
    this.dataShare.toggleIsDirectiveClose(event);
  }

  onChange(option) {
    this.datepickerOption = option;
    switch(this.datepickerOption.value) {
      // case 'today':
      //   this.daterange = false;
      //   this.date_value = toDate(this.date_value);
      //   this.hideDatepicker = true;
      //   break;
      case 'custom':
        this.daterange = true;
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(startOfWeek(new Date()));
        this.date_range_value = this.date_range_value.slice();
        this.hideDatepicker = false;
        break;
      case 'week':
        this.daterange = true;
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(startOfWeek(new Date()));
        this.date_range_value = this.date_range_value.slice();
        this.hideDatepicker = true;

        break;
      case 'month':
        this.daterange = true;
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(startOfMonth(new Date()));
        this.date_range_value = this.date_range_value.slice();
        this.hideDatepicker = true;

        break;
      case 'year':
        this.daterange = true;
        this.date_range_value[1] = toDate(this.date_range_value[1]);
        this.date_range_value[0] = toDate(startOfYear(new Date()));
        this.date_range_value = this.date_range_value.slice();
        this.hideDatepicker = true;

        break;
      default:
        this.daterange = true;
    }
  }

}
