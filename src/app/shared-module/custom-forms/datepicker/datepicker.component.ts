import { Component, Input, OnInit } from '@angular/core';
import { FormGroup} from '@angular/forms';

@Component({
  selector: 'app-datepicker',
  templateUrl: './datepicker.component.html',
  styleUrls: ['./datepicker.component.scss']
})


export class DatepickerComponent implements OnInit {
  @Input() fields: any;
  @Input() form: FormGroup;

  datepickerOption: string = 'on';
  daterange: boolean = false;
  datepickerOptions = [
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'inlast', label: 'In The Last' },
    { value: 'on', label: 'On' },
    { value: 'between', label: 'Between' },    
  ]

  constructor() { }

  ngOnInit() {
  }

  onChange() {
    switch(this.datepickerOption) {
      case 'on':
        this.daterange = false;
        break;
      default:
        this.daterange = true;
    }
  }

}
