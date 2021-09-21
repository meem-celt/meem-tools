import { AfterViewInit, ChangeDetectorRef, Component, Input } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from '../_service/field-control.service';

@Component({
  selector: 'app-text-box',
  templateUrl: './text-box.component.html',
  styleUrls: ['./text-box.component.scss']
})
export class TextBoxComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  isValueExist = false;
  params = {};

  constructor(private cdr: ChangeDetectorRef, private service: ApiService, private fieldCS: FieldControlService,
    private route: Router) { }

  ngAfterViewInit() {
    if (this.fields.metaData && this.fields.metaData.disableByDefault) {
      const formArrayName = this.fields.key;
      this.form.controls[formArrayName].disable();
      if (this.fields.metaData.defaultValue) {
        this.form.controls[this.fields.key].setValue(this.fields.metaData.defaultValue);
      }
    }
    if (this.fields.metaData && this.fields.metaData.type) {
      this.fields.type = this.fields.metaData.type;
    }

    if (this.form.controls[this.fields.key].value) {
      if (typeof (this.form.controls[this.fields.key].value) === 'number') {
        //checking if value has decimal value or not
        const value = this.form.controls[this.fields.key].value % 1 === 0 ? this.form.controls[this.fields.key].value : (this.form.controls[this.fields.key].value).toFixed(2);
        this.form.controls[this.fields.key].setValue(value);
      }

    }

    //set email validator
    setTimeout(() => {
      if (this.fields.metaData && this.fields.metaData['checkIfEmail']) {
        this.form.controls[this.fields.key].setValidators(Validators.email);
      }
    }, 0);

    this.form.controls[this.fields.key].valueChanges.subscribe(res => {
      if (res) {
        this.checkIfAlreadyExist(res);
        this.checkToSumUpValuesInOtherField(res);
      }
    });
    this.addFilterParams();
    this.changeLabelBasedOnLeadCurrency();
    if (this.form && this.form['isEditForm']) { this.checkIfAlreadyExist();}
    this.setValueOnRouteMatch();
    this.cdr.detectChanges();
    this.disableOnUpdate();
  }

  disableOnUpdate() {
    if(this.form['isEditForm'] && this.fields.isDisabledOnUpdate) {
      this.form.controls[this.fields.key].disable();
    }
  }

  onInput(event) {
    if (this.fields.metaData && this.fields.metaData.type) {
      switch (this.fields.metaData.type) {
        case 'number':
          this.form.controls[this.fields.key].setValue(Number(event.target.value));
          if (this.form.controls[this.fields.key] && this.fields.metaData.hasOwnProperty('wizardKey')) {
            this.setParamsToSwitchFields(event.target.value, this.fields.metaData, this.fields.key);
          }
          break;
      }
    } else {
      this.form.controls[this.fields.key].setValue(event.target.value);
    }
    this.form.controls[this.fields.key].markAsTouched();
  }

  get fieldControl() {
    return this.form.get(this.fields.key);
  }

  addFilterParams() {
    if (this.fields.metaData.hasOwnProperty("filtersParams")) {
      this.fields.metaData['filtersParams'].forEach(filters => {
        this.form.controls[filters.dataKey].valueChanges.subscribe((value) => {
          if (value && value.hasOwnProperty("id")) {
            this.params[filters.filterKey] = value.id;
          } else if (typeof value === "string") {
            this.params[filters.filterKey] = value;
          }
        });
      });
    }
  }

  checkIfAlreadyExist(value?) {
    if (this.form && this.form['isEditForm']) {
      // check if form is opened in edit state
      if (this.fields.metaData && this.fields.metaData.editValue) {
        if (this.fields.metaData.editValue && value === this.fields.metaData.editValue) {
          this.isValueExist = false;
          this.form.setErrors(null);
          this.form.controls[this.fields.key].setErrors(null);
        } else {
          this.checkForValueAndSetErrors(value);
        }
      } else {
        // check for already saved value from API
        if (this.fields.metaData && this.fields.metaData['checkForExistingValue'] && this.fields.value) {
          if (this.fields.metaData['name']) {
            this.params['name'] = this.form.controls[this.fields.key].value;
            this.service.getAssociationsCount(this.fields.metaData['name'], this.params['name']).subscribe(res => {
              if (res > 0) {
                this.fields.metaData['editValue'] = this.fields.value;
                this.isValueExist = false;;
                if (this.form.errors && this.form.errors['incorrect'] === true) {
                  this.form.setErrors(null);
                  this.form.controls[this.fields.key].setErrors(null);
                }
              }
            });
          }
        }
      }
    } else {
      // if form is opened in create state
      this.checkForValueAndSetErrors(value);
    }
  }

  disableFormOnNameMatch() {
    this.isValueExist = true;
    this.form.setErrors({ 'incorrect': true });
    this.form.controls[this.fields.key].setErrors({ 'incorrect': true });
  }

  enableFormOnNameMatch() {
    this.isValueExist = false;
    this.form.setErrors(null);
    this.form.controls[this.fields.key].setErrors(null);
  }

  checkForValueAndSetErrors(value) {
    if (this.fields.metaData && this.fields.metaData['checkForExistingValue']) {
      if (this.fields.metaData && this.fields.metaData['checkForExistingValue']) {
        let url = this.fields.url + value;
        if (this.fields.metaData['checkForExistingValueParent']) {
          if (!this.fields.metaData['parentInLocalStorage'] && this.form.controls[this.fields.metaData['checkForExistingValueParent']]['value']) {
            if (this.fields.metaData['customParentField']) {
              url = url + `&${this.fields.metaData['customParentField']}=${this.form.controls[this.fields.metaData['checkForExistingValueParent']]['value']['id']}`;
            } else {
              url = url + `&${this.fields.metaData['checkForExistingValueParent']}=${this.form.controls[this.fields.metaData['checkForExistingValueParent']]['value']['id']}`;
            }
          } else if (this.fields.metaData['parentInLocalStorage']) {
            let val = localStorage.getItem(this.fields.metaData['parentInLocalStorageKey']);
            url = url + `&${this.fields.metaData['checkForExistingValueParent']}=${val}`;
          }
        }
        if (this.fields.metaData.hasOwnProperty("filtersParams")) {
          url += '&' + this.service.toQueryParams(this.params);
        }
        this.service.getBaseURL(url).subscribe(result => {
          if ((typeof (result) === 'boolean' && result) || (typeof (result) === 'object' && result.results && result.results.length > 0)) {
            this.disableFormOnNameMatch();
          } else {
            this.enableFormOnNameMatch();
          }
        });
      }
    }
  }

  checkToSumUpValuesInOtherField(res) {
    if (this.fields.metaData['checkForSum']) {
      if (this.fields.metaData['lookUp'] && this.fields.metaData['lookUp']['lookUpKey']) {
        if (this.form.controls[this.fields.metaData['lookUp']['lookUpKey']]) {
          let value = this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value;
          this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].setValue(0);
          if (value) {
            if (this.fields.metaData['lookUp']['otherLookUpKeys']) {
              let sum = 0;
              this.fields.metaData['lookUp']['otherLookUpKeys'].forEach(el => {
                if (this.form.controls[el] && this.form.controls[el].value) {
                  if (typeof (this.form.controls[el].value) === 'number') {
                    sum = sum + Number(this.form.controls[el].value);
                  }
                }
              });
              sum = sum + Number(res);
              this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].setValue(sum);
            }
          } else {
            this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].setValue(res);
          }
        }
      }
    }
  }

  setParamsToSwitchFields(val, metaData, fieldKey) {
    if (metaData.hasOwnProperty('wizardKey')) {
      let displayData = JSON.parse(sessionStorage.getItem('wizard'));
      let key = displayData.leadType.name.toLowerCase() + '_' + this.fields.key;
      let data = { key: key, value: val, defaultKey: this.fields.key };
      let wizard = JSON.parse(sessionStorage.getItem('wizard'));
      if (val > 0) {
        wizard[metaData.wizardKey] = data;
        wizard[fieldKey] = parseInt(val);
        let keys = { 'keys': metaData.lookupKeys }
        wizard['wizard_params'] = keys
        sessionStorage.setItem('wizard', JSON.stringify(wizard));
      } else {
        delete wizard[metaData.wizardKey];
        delete wizard[fieldKey];
        sessionStorage.setItem('wizard', JSON.stringify(wizard));
      }
    }
  }

  changeLabelBasedOnLeadCurrency() {
    const lead = Utility.getLeadFromMetaFieldForCurrencyExchange(this.fields, this.form);
    if (lead) {
      this.service.getLead(lead.toString(), { 'fields': 'display_currency_exchange' }).subscribe(result => {
        if (result && result.hasOwnProperty('display_currency_exchange') && result['display_currency_exchange']) {
          this.fields.label += " (".concat(result['display_currency_exchange']['shortForm'].toString(), ")");
        }
      });
    }
  }

  setValueOnRouteMatch() {
    if (this.fields.metaData['setValueOnRouteMatch'] && !this.form['isEditForm']) {
      let urls = Object.keys(this.fields.metaData)
      urls = urls.filter(el => el !== 'setValueOnRouteMatch');
      // URL to Match 
      let urlToMatch;
      urlToMatch = this.route.url.split('/');
      let id = urlToMatch.pop();
      urlToMatch = urlToMatch.join('/');
      if (urls.includes(urlToMatch)) {
        let url = `${this.fields.metaData[urlToMatch]['url']}${this.fields.metaData[urlToMatch]['param']}=${id}`;
        if (url.includes('?createRightPane')) {
          url = url.slice(0, url.indexOf('?createRightPane'));
        }
        this.service.getBaseURL(url).subscribe(data => {
          if (data && data.results && data.results[0] && data.results[0]) {
            if (data.results[0].hasOwnProperty('name')) {
              this.form.controls[this.fields.key].setValue(data.results[0].name);
              this.checkIfAlreadyExist(data.results[0].name);
              this.fields.disabled = true;
            }
          }
        });
      }
    }
  }
}