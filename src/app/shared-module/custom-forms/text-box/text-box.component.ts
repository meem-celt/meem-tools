import { AfterViewInit, ChangeDetectorRef, Component, Input } from '@angular/core';
import { UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription, combineLatest, Observable } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { ParentComponent } from '../../parent/parent.component';

@Component({
  selector: 'app-text-box',
  templateUrl: './text-box.component.html',
  styleUrls: ['./text-box.component.scss']
})
export class TextBoxComponent extends ParentComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  params = {};
  urlId: any;
  activeUrl: any;
  changeListnerSubscriberForText: Subscription;
  decimalPlaces = 2;
  numberPattern = "/\d+/g";
  initialLookUp = false;
  disabled = false;
  
  constructor(private cdr: ChangeDetectorRef, private service: ApiService,
    private dataShare: DataShareService,
    private route: Router, private utilsService: UtilsService) {
      super();
    }

  ngAfterViewInit() {
    [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.route.url.split("?")[0]);
    if (this.fields.metaData?.disableByDefault || this.fields.disabled) {
     this.disabled = true;
    }
    if (this.fields.metaData.defaultValue) {
      this.form.controls[this.fields.key].setValue(this.fields.metaData.defaultValue);
    }
    if (this.fields.metaData && this.fields.metaData.type) {
      this.fields.type = ['number', 'revenue'].includes(this.fields.metaData.type)? "text": this.fields.metaData.type;
    }
    if (this.fields.metaData && this.fields.metaData.filePreview) {
      this.dataShare.getUploadDocsInfo().subscribe(result => {
        if (result.hasOwnProperty('value')) {
          this.form.controls[this.fields.key].markAsTouched();
          this.form.controls[this.fields.key].setValue(result['value'].length > 0 ? result['value'][0].name : '');
          this.cdr.detectChanges();
        }
      })
    }
    if (this.form.controls[this.fields.key].value) {
      if (typeof (this.form.controls[this.fields.key].value) === 'number') {
        if (this.fields.metaData && this.fields.metaData.decimalPlaces) {
          this.decimalPlaces = this.fields.metaData.decimalPlaces;
        }
        //checking if value has decimal value or not
        const value = this.form.controls[this.fields.key].value % 1 === 0 ? this.form.controls[this.fields.key].value : (this.form.controls[this.fields.key].value).toFixed(this.decimalPlaces);
        this.form.controls[this.fields.key].setValue(value);
      }
    }

    //set email validator
    setTimeout(() => {
      if (this.fields.metaData && this.fields.metaData['checkIfEmail']) {
        this.form.controls[this.fields.key].setValidators(Validators.email);
      }
    }, 0);

    this.form.controls[this.fields.key].valueChanges.pipe(debounceTime(500)).subscribe(res => {
      if (res) {
        this.checkIfAlreadyExist(res);
        this.checkToSumUpValuesInOtherField(res);
        this.checkForParentAndSetErrors(res);
      } else {
        this.form.controls[this.fields.key].setValue(null, { emitEvent: false });
        if (!this.form.controls[this.fields.key].invalid) {
          this.fields.required ? this.form.controls[this.fields.key].setErrors({ 'required': true }) : true;
        }
      }
    });
    this.addFilterParams();
    if (this.form && this.form['isEditForm']) {
      this.checkIfAlreadyExist();
    } else if (this.form && this.form['isDuplicateEntity']) {
      this.checkIfAlreadyExist(this.fields.value);
    }
    this.setValueOnRouteMatch();
    this.setValueBasedOnKeysValue();
    this.setValueIfFieldHasLookUp();
    this.checkIfAlreadyExistWithinParentEntiy();
    this.setDisableBasedOnOtherFields();
    this.setValueFromSessionStorage();
    this.cdr.detectChanges();
    this.disableOnUpdate();
    this.setDefaultValueSelf();
  }

  disableOnUpdate() {
    if (this.form['isEditForm'] && this.fields.isDisabledOnUpdate) {
      this.form.controls[this.fields.key].disable();
    }
  }

  onInput(event) {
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

  setValueFromSessionStorage() {
    if (this.fields.metaData['checkFromSessionStorage'] && this.fields.metaData['wizardLookSessionStorageKey'] && !this.form['isEditForm']) {
      let storageKey = this.fields.metaData['wizardLookSessionStorageKey']
      let value = JSON.parse(sessionStorage.getItem(storageKey))[this.fields.metaData['localStorageKey']];
      setTimeout(() => {
        this.form.controls[this.fields.key].setValue(value);
      }, 5000);
      // Temp fix as dynamic fields are not getting populated. 
    }
  }

  setDefaultValueSelf() {
    if (this.fields?.metaData?.initialDefaultValueSelfURL && !this.form['isEditForm'] && this.fields?.metaData?.lookUpKey) {
      this.service.getBaseURL(this.fields.url.replace('$id',this.urlId)).subscribe(result => {
        this.form.controls[this.fields.key].setValue(result[this.fields?.metaData['lookUpKey']]);
      });
    }
  }
  
  checkIfAlreadyExistWithinParentEntiy() {
    if (this.fields.metaData && this.fields.metaData['checkForExistingValue']) {
      if (this.fields.metaData['checkForExistingValueParent']) {
        if (!this.fields.metaData['parentInLocalStorage'] && this.form.controls[this.fields.metaData['checkForExistingValueParent']]) {
          const parentEntity = this.fields.metaData['checkForExistingValueParent'];
          this.form.controls[parentEntity].valueChanges.pipe(debounceTime(100)).subscribe(res => {
            if (res && this.form.controls[this.fields.key].value) {
              if (this.form.controls[parentEntity].touched) {
                this.checkForValueAndSetErrors(this.form.controls[this.fields.key].value);
              }
            }
          });
        }
      }
    }
  }

  togglePasswordDisplay() {
    if (this.fields.type === 'password') {
      this.fields.type = 'text';
    } else {
      this.fields.type = 'password';
    }
  }

  enableFormOnNameMatch() {
    this.form.setErrors(null);
    this.form.controls[this.fields.key].setErrors(null);
  }

  checkIfAlreadyExist(value?) {
    if (this.form && this.form['isEditForm']) {
      // check if form is opened in edit state
      if (this.fields.metaData && this.fields.metaData.hasOwnProperty('checkForExistingValue') && this.fields.metaData['checkForExistingValue']) {
        this.fields.metaData['editValue'] = this.fields.value;
      }
      if (this.fields.metaData && this.fields.metaData.editValue) {
        if (this.fields.metaData.editValue && value && value.toString().toLowerCase() === this.fields.metaData.editValue.toString().toLowerCase()) {
          this.enableFormOnNameMatch();
        } else {
          this.checkForValueAndSetErrors(value);
        }
      } else {
        // check for already saved value from API
        if (this.fields.metaData && this.fields.metaData['checkForExistingValue'] && this.fields.value) {
          if (this.fields.metaData['name']) {
            this.params['name__iexact'] = this.form.controls[this.fields.key].value;
            this.service.getAssociationsCount(this.fields.metaData['name'], this.params).subscribe(res => {
              if (res > 0) {
                this.fields.metaData['editValue'] = this.fields.value;
                if (this.form.errors && this.form.errors['customError'] === this.fields.metaData.error) {
                  this.enableFormOnNameMatch();
                  this.cdr.detectChanges();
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

  checkForParentAndSetErrors(value) {
    if (value) {
      if (this.fields.metaData['checkForParentAndSetErrors']) {
        let parentValue = this.form.get([this.fields.metaData['checkForParentAndSetErrors']['lookUp']['lookUpKey']]).value;
        if (parentValue) {
          let opt = this.fields.metaData['checkForParentAndSetErrors']['errors'].find(item => item.key === (parentValue['name'] ? parentValue['name'] : parentValue));
          if (value < opt['min'] || value > opt['max']) {
            this.form.controls[this.fields.key].setErrors({ 'customError': opt['error'] });
          } else {
            this.enableFormOnNameMatch();
          }
        }
      }
    }
  }

  checkForValueAndSetErrors(value) {
    if (value && this.fields.metaData && this.fields.metaData['checkForExistingValue']) {
      let url = this.fields.url + encodeURIComponent(value);

      if (this.fields.metaData.hasOwnProperty("iexactLookUpField") && this.fields.metaData.hasOwnProperty("iexactLookUpKey")) {
        url += '&' + this.fields.metaData['iexactLookUpKey'] + '=' + this.form.controls[this.fields.metaData['iexactLookUpField']].value;
      }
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
        } else {
          this.enableFormOnNameMatch();
          return;
        }
      }
      if (this.fields.metaData.hasOwnProperty("filtersParams")) {
        url += '&' + this.service.toQueryParams(this.params);
      }
      
      if (this.form.controls[this.fields.key].valid) {
        this.form.setErrors({ 'incorrect': true });
        this.service.getBaseURL(url).subscribe({next: result => {
          if ((result && typeof (result) === 'boolean') || (result && typeof (result) === 'object' && result.results && result.results.length > 0)) {
            this.form.controls[this.fields.key].setErrors({ 'customError': this.fields.metaData.error });
          } else {
            this.enableFormOnNameMatch();
          }
          this.cdr.detectChanges();
          }, error: error => {
            this.form.controls[this.fields.key].setErrors({ 'customError': this.fields.metaData.error });
          }});
        }
      }
  }

  checkToSumUpValuesInOtherField(res) {
    if (this.fields.metaData['checkForSum']) {
      if (this.fields.metaData['lookUp'] && this.fields.metaData['lookUp']['lookUpKey'] && !isNaN(res)) {
        if (this.form.controls[this.fields.metaData['lookUp']['lookUpKey']]) {
          let value = this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value;
          this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].setValue(0);
          if (value) {
            if (this.fields.metaData['lookUp']['otherLookUpKeys']) {
              let sum = 0;
              this.fields.metaData['lookUp']['otherLookUpKeys'].forEach(el => {
                if (this.form.controls[el] && this.form.controls[el].value) {
                  if (!isNaN(this.form.controls[el].value)) {
                    sum = sum + Number(this.form.controls[el].value);
                  }
                }
              });
              sum = sum + Number(res);
              this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].setValue(sum);
              this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].markAsDirty();
            }
          } else {
            this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].setValue(res);
            this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].markAsDirty();
          }
        }
      }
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
              this.cdr.detectChanges();
            }
          }
        });
      }
    }
  }

  setValueBasedOnKeysValue() {
    if (this.fields && this.fields.metaData && this.fields.metaData['setValueBasedOnKeysValue']) {
      const lookUpKeys = this.fields.metaData['setValueBasedOnKeysValue']['lookUpKeys'];
      let isListnerFormValid = true;
      if (lookUpKeys?.length) {
        let lookUpkeysChangeListner: Observable<any>[] = [];
        lookUpKeys.forEach((field: string) => {
          if (field && this.form?.controls?.[field]) {
            lookUpkeysChangeListner.push(this.form.controls[field].valueChanges);
          }
        });
        lookUpKeys.some(el => {
          if (el && this.form && this.form.controls && !this.form.controls.hasOwnProperty(el)) {
            isListnerFormValid = false;
            return isListnerFormValid;
          }
        });
        if (this.form && isListnerFormValid) {
          this.changeListnerSubscriberForText = combineLatest(lookUpkeysChangeListner)
            .pipe(debounceTime(500))
            .subscribe(async (change) => {
              if (change) {
                let isChangeDataValid = true;
                const isDisableAutopopulateOnEdit = this.fields.metaData['setValueBasedOnKeysValue']['isDisableAutopopulateOnEdit'];
                change.some(el => { if (!el) { isChangeDataValid = false; return isChangeDataValid } });
                if (this.fields.metaData['setValueBasedOnKeysValue']['setRoRevenueValue']) {
                  const value = await this.utilsService.getRORevenueValue(isChangeDataValid, lookUpKeys, this.form, this.fields);
                  if (value) {
                    this.form.controls[this.fields.key].setValue(value);
                    this.form.controls[this.fields.key].markAsDirty();
                  }
                }
                if (this.form['isEditForm'] && isDisableAutopopulateOnEdit) {
                  return;
                }
                if (this.fields.metaData['setValueBasedOnKeysValue']['setValueUsingUrl']) {
                  const url = this.fields.metaData['setValueBasedOnKeysValue']['url'];
                  const id = change && change[0] && change[0].hasOwnProperty("id") ? change[0]['id'] : '';
                  if (url && id) {
                    this.service.getBaseURL(url + id).subscribe(res => {
                      if (res && res.results) {
                        const data = res.results;
                        let autoPopulateValue;
                        if (this.fields.metaData['setValueBasedOnKeysValue']['setTextValue']) {
                          autoPopulateValue = res.results[0] && res.results[0].hasOwnProperty(this.fields.key) ? res.results[0][this.fields.key] : '';
                        } else {
                          if (data.hasOwnProperty('name')) {
                            autoPopulateValue = data.results[0].name;
                          }
                        }
                        this.form.controls[this.fields.key].setValue(autoPopulateValue);
                        this.form.controls[this.fields.key].markAsDirty();
                        if (this.fields.metaData['setValueBasedOnKeysValue']['disable']) {
                          this.form.controls[this.fields.key].disable();
                        }
                        this.cdr.detectChanges();
                      }
                    });
                  } else {
                    this.form.controls[this.fields.key].setValue(null);
                    this.form.controls[this.fields.key].markAsDirty();
                    this.form.controls[this.fields.key].disable();
                  }
                }
              }
            });
        }
      }
    }
  }

  setValueIfFieldHasLookUp() {
    if (this.form.controls[this.fields.metaData['lookUp'] && this.fields.metaData['lookUp']['lookUpKey']]) {
      if (this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value) {
        this.lookUpValueChanger(this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value, true);
      }
      this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].valueChanges.subscribe((value) => {
        this.lookUpValueChanger(value);
      });
    }
  }

  lookUpValueChanger(value, initialLoad = false) {
    if (!value) {
      this.setValuesForLookUp(null, this.fields.metaData['lookUp']);
    } else {
      if (!this.initialLookUp && this.form.controls[this.fields.key].value && initialLoad) {
        this.initialLookUp = true;
      } else if (value) {
        this.initialLookUp = true;
        this.setValuesForLookUp(value, this.fields.metaData['lookUp']);
      }
    }
  }

  setValuesForLookUp(value, lookUp) {
    if (value && ((value.hasOwnProperty('id') && value.id) || Number.isInteger(value))) {
      if (Number.isInteger(value)) {
        value = { 'id': value };
      }
      let param = {};
      param[lookUp['param']] = value.id;
      this.service.getBaseURL(lookUp['url'].toString().concat(this.service.toQueryParams(param))).subscribe(data => {
        const dataKey = lookUp.hasOwnProperty('dataKey') ? lookUp['dataKey'] : this.fields.key;
        if (data && data.results && data.results[0] && data.results[0][dataKey]) {
          this.form.controls[this.fields.key].setValue(data.results[0][dataKey]);
        }
      });
    }
  }

  setDisableBasedOnOtherFields() {
    if(this.fields && this.fields.metaData && this.fields.metaData['disableBasedOnOtherFieldValues']) {
      let lookUpKey = this.fields.metaData['disableBasedOnOtherFieldValues']['lookUpKey'];
      let lookUpValue = this.fields.metaData['disableBasedOnOtherFieldValues']['lookUpValue'];

      lookUpKey =  Array.isArray(lookUpKey)? lookUpKey: [lookUpKey];
      lookUpValue = Array.isArray(lookUpValue)? lookUpValue: [lookUpValue];
      let isDisabled: boolean = false;

      lookUpKey.forEach((key, index) => {
        if(this.form && this.form.controls && this.form.controls.hasOwnProperty(key)) {
          this.form.controls[key].valueChanges.subscribe((value) => { 
              value = value && value.hasOwnProperty('name')? value['name']: value;
              if(value === lookUpValue[index]) {
                this.form.controls[this.fields.key].reset();
                if(this.fields.metaData['disableBasedOnOtherFieldValues']['value']) {
                  const value = this.fields.metaData['disableBasedOnOtherFieldValues']['value'];
                  this.form.controls[this.fields.key].setValue(value);
                }
                if(this.fields.metaData['disableBasedOnOtherFieldValues']['disableOnUpdate']) {
                  this.form.controls[this.fields.key].disable();
                  isDisabled = true;
                } 
              } else {
                if(!isDisabled) {
                  this.form.controls[this.fields.key].enable();
                }
              }
          });
        }
      })
    }
  }
} 
