import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-input-fields',
  templateUrl: './input-fields.component.html',
  styleUrls: ['./input-fields.component.scss'],
  host: { class: 'mb-4'} 
})
export class InputFieldsComponent implements OnInit {
  @Output() valueChanges = new EventEmitter();
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() formName: string;
  @Input() rowForm: any;
  @Input() uploadFormGroup: string;
  @Input() isTargeting: boolean;
  isHidden = false;

  constructor(private api: ApiService) { }

  ngOnInit(): void {
    if (this.fields.metaData) {
      if (this.fields.metaData.isHidden || this.fields.metaData.hidden) {
        this.isHidden = true;
        
        if (this.fields.metaData.showByUrl) {
          let url = this.fields.metaData.showByUrl.url;
          url += '?fields=' + this.fields.metaData.showByUrl.checkField + '&';
          if (this.fields.metaData.showByUrl.sessionParam) {
            url += this.fields.metaData.showByUrl.sessionParam.urlName + '=' + sessionStorage.getItem(this.fields.metaData.showByUrl.sessionParam.sessionName) + '&';
          }
          this.api.getBaseURL(url).subscribe(result => {
            if (result && result.results && result.results[0]) {
              let checkValue = result.results[0];
              this.fields.metaData.showByUrl.checkField.split('__').forEach((key: string) => {
                checkValue = checkValue[key];
              });
              if (checkValue === this.fields.metaData.showByUrl.checkValue) {
                this.isHidden = false;
              }
            }
          });
        }
      }
        
      if (this.fields.metaData.changeLabelByUrl) {
        let url = this.fields.metaData.changeLabelByUrl.url;
        url += '?fields=' + this.fields.metaData.changeLabelByUrl.checkField + '&';
        if (this.fields.metaData.changeLabelByUrl.sessionParam) {
          url += this.fields.metaData.changeLabelByUrl.sessionParam.urlName + '=' + sessionStorage.getItem(this.fields.metaData.changeLabelByUrl.sessionParam.sessionName) + '&';
        }
        this.api.getBaseURL(url).subscribe(result => {
          if (result && result.results && result.results[0]) {
            let checkValue = result.results[0];
            this.fields.metaData.changeLabelByUrl.checkField.split('__').forEach((key: string) => {
              checkValue = checkValue[key];
            });
            if (checkValue === this.fields.metaData.changeLabelByUrl.checkValue) {
              this.fields.label = this.fields.metaData.changeLabelByUrl.label;

              if (this.fields.metaData.changeLabelByUrl.disable) {
                this.form.controls[this.fields.key].disable();
              }
            }
          }
        });
      }
    }
  }

  get isValid() {
    return this.form.controls[this.fields.key].valid;
  }

  getExcludingParams($event) {
    this.valueChanges.emit($event);
  }
}
