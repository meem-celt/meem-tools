import { Component, Input, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-single-date-picker',
  templateUrl: './single-date-picker.component.html',
  styleUrls: ['./single-date-picker.component.scss']
})

export class SingleDatePickerComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() preselect: any;
  @ViewChild('singleDatePicker', {"static":false}) singleDatePickerRef: ElementRef;
  bsConfig: Partial<BsDatepickerConfig>;

  constructor(private dataShare: DataShareService) {
    this.bsConfig = Object.assign({},
      {
        containerClass: 'theme-default',
        rangeInputFormat: 'YYYY-MM-DD',
        isAnimated: true,
        rangeSeparator: ' | ',
        showWeekNumbers: false
      });
  }

  ngAfterViewInit() {
    this.fields["queryOperator"] = ""

    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val==null){
        this.singleDatePickerRef.nativeElement.value=null

      }
    });
  }

  ngOnChanges(changes) {
    if (changes && changes.preselect) {
      this.form.controls[this.fields.key].setValue(changes.preselect.currentValue.toISOString().split('T')[0]);
    }
  }

  closeable(event) {
    this.dataShare.toggleIsDirectiveClose(event);
  }

  onValueChange(event) {
    let value = null
    if(event){
      value = event.toISOString().split('T')[0]
    } 
    this.form.controls[this.fields.key].setValue(value);
  }
}
