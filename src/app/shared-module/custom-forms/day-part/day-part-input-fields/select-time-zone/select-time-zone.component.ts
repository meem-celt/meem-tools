import { Component, OnInit, Input } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-select-time-zone',
  templateUrl: './select-time-zone.component.html',
  styleUrls: ['./select-time-zone.component.scss']
})
export class SelectTimeZoneComponent implements OnInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  options: any;

  constructor(private service: ApiService) { }

  ngOnInit() {
    this.getData();
  }

  getData() {
    let formValue = this.form.controls[this.fields.key].value;
    this.service.getTypeHeadSearch(this.fields['url']).subscribe((result) => {
      this.options = result.results;
      if (this.fields.metaData && this.fields.metaData.length > 0) {
        this.options.filter(o => this.fields.metaData.filter(({ name, timeZone }) => {
          if (o.name === name) {
            o['value'] = timeZone;
          }
        }
        ));
        //set by defalut value
        if (this.options && this.options.length > 0) {
          this.options.forEach(element => {
            if (element.name === formValue) {
              this.form.controls[this.fields.key].setValue(element.name);
            }
          });
        }
      }
    });
  }

  setValue(option) {
    this.form.controls[this.fields.key].setValue(option);
  }
}
