import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-input-fields',
  templateUrl: './input-fields.component.html',
  host: {'class': 'd-flex'}
})
export class InputFieldsComponent implements OnInit {
  @Output() valueChanges = new EventEmitter();
  @Output() onMultiInputFieldChanges = new EventEmitter<{}>();
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() formName: string;
  @Input() rowForm: any;
  @Input() uploadFormGroup: string;
  @Input() isTargeting: boolean;
  @Input() horizontalOrientation = false;
  @Input() darkTheme = false;
  @Input() reset: boolean;
  @Input() column = false;
  @Input() hideVerticalBar: boolean;
  @Input() hideLabel = false;
  @Input() formType: string;
  preselect: any;
  isHidden = false;
  isRemoved = false;

  constructor(private api: ApiService, private router: Router) { }

  ngOnInit(): void {
    if (this.fields.metaData) {
      if (this.fields.controlType == 'multiSelectDropDown' && this.fields.metaData['localStorageKey'] 
        && this.fields.metaData['localStorageKeyField'] && !this.fields.metaData['checkFromSessionStorage']) {
        if (localStorage.getItem(this.fields.metaData['localStorageKey'])) {
          this.isHidden = false;
        } else {
          this.isHidden = true;
        }
      }
      if (this.fields.metaData.isHidden || this.fields.metaData.hidden) {
        this.isHidden = true;
      }
      if (this.fields.metaData.isRemoved) {
        this.isRemoved = true;

        if (this.fields.metaData.showOnEdit && this.form['isEditForm']) {
          this.isRemoved = false;
        }
        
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
                this.isRemoved = false;
              }
            }
          });
        }

        if (this.fields.metaData.removeByRoute) {
          let [activeUrl, id] = Utility.getIdAndUrl(this.router.url.split('?')[0]);

          if (this.fields.metaData.removeByRoute != activeUrl) {
            this.isRemoved = false;
          }
        }
      }
    }
    if (this.isHidden) {
      this.hideVerticalBar = true;
    }
  }

  getExcludingParams($event) {
    this.valueChanges.emit($event);
  }
}
