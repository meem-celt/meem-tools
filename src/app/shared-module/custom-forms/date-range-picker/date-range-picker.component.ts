import { Component, Input } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';

@Component({
  selector: 'app-date-range-picker',
  templateUrl: './date-range-picker.component.html',
  styleUrls: ['./date-range-picker.component.scss']
})
export class DateRangePickerComponent {
  @Input() fields: any;
  @Input() form: FormGroup;
  bsConfig: Partial<BsDatepickerConfig>;

  constructor() {
    this.bsConfig = Object.assign({}, 
      { 
        containerClass: 'theme-default',
        dateInputFormat: 'DD-MM-YYYY',
        isAnimated: true,
        rangeSeparator: '                                                            |    '
      });
  }

}
