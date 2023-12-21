import { AfterViewInit, ChangeDetectorRef, Component, Injector, Input, OnDestroy } from '@angular/core';
import { Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription, combineLatest, Observable } from 'rxjs';
import { debounceTime, skip } from 'rxjs/operators';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { ParentComponent } from '../../parent/parent.component';
import { format } from 'date-fns/esm';

@Component({
  selector: 'app-text-box',
  templateUrl: './text-box.component.html',
  styleUrls: ['./text-box.component.scss']
})
export class TextBoxComponent extends ParentComponent implements AfterViewInit, OnDestroy {
  params = {};
  urlId: any;
  activeUrl: any;
  changeListnerSubscriberForText: Subscription;
  decimalPlaces = 2;
  numberPattern = "/\d+/g";
  validators = Validators;
  Utility = Utility;
  subscription_1: Subscription;
  subscription_2: Subscription;
  subscription_3: Subscription;

  constructor(private cdr: ChangeDetectorRef, private service: ApiService,
    private dataShare: DataShareService,
    private route: Router, private utilsService: UtilsService,
    private injector: Injector) {
    super(injector);
  }

  ngAfterViewInit() {
    [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.route.url.split("?")[0]);
    if (this.fields.metaData?.disableByDefault || this.fields.disabled) {
      this.form.controls[this.fields.key].disable();
    }
    if (this.fields.metaData.defaultValue) {
      this.form.controls[this.fields.key].setValue(this.fields.metaData.defaultValue);
    }
    if (this.fields.metaData && this.fields.metaData.type) {
      this.fields.type = ['number', 'revenue'].includes(this.fields.metaData.type) ? "text" : this.fields.metaData.type;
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
        this.form.controls[this.fields.key].value % 1 !== 0 ? this.form.controls[this.fields.key].setValue((this.form.controls[this.fields.key].value).toFixed(this.decimalPlaces)) : '';
      }
    }

    //set email validator
    setTimeout(() => {
      if (this.fields.metaData && this.fields.metaData['checkIfEmail']) {
        this.form.controls[this.fields.key].setValidators(Validators.email);
      }
    }, 0);

    this.subscription_1 = this.form.controls[this.fields.key].valueChanges.pipe(debounceTime(500)).subscribe(res => {
      if (res || (typeof(res) === 'number' && !isNaN(res))) {
        this.checkIfAlreadyExist(res);
        this.checkToSumUpValuesInOtherField(res);
        this.checkForParentAndSetErrors(res);
        if(this.fields?.metaData?.['type'] === 'number' && (res).toString().includes(',') ) {
          this.form.controls[this.fields.key].setValue(res.replaceAll(',', '') )
        }  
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
    this.processValueUsingValueListener();
    this.setValueOnRouteMatch();
    this.setValueBasedOnKeysValue();
    this.checkIfAlreadyExistWithinParentEntiy();
    this.setDisableBasedOnOtherFields(this.fields, this.form);
    this.disableOnUpdate();
    this.setDefaultValueSelf();
    this.sharedValueByShareService();
    this.getValueByShareService();
    this.setByParentValue();
    this.cdr.detectChanges();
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
        this.subscription_2 = this.form.controls[filters.dataKey].valueChanges.subscribe((value) => {
          if (value && value.hasOwnProperty("id")) {
            this.params[filters.filterKey] = value.id;
          } else if (typeof value === "string") {
            this.params[filters.filterKey] = value;
          }
        });
      });
    }
  }

  checkIfAlreadyExistWithinParentEntiy() {
    if (this.fields.metaData && this.fields.metaData['checkForExistingValue']) {
      if (this.fields.metaData['checkForExistingValueParent']) {
        if (!this.fields.metaData['parentInLocalStorage'] && this.form.controls[this.fields.metaData['checkForExistingValueParent']]) {
          const parentEntity = this.fields.metaData['checkForExistingValueParent'];
          this.subscription_3 = this.form.controls[parentEntity].valueChanges.pipe(debounceTime(100)).subscribe(res => {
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

  setDefaultValueSelf() {
    if (this.fields?.metaData?.initialDefaultValueSelfURL && !this.form['isEditForm'] && this.fields?.metaData?.lookUpKey) {
      this.service.getBaseURL(this.fields.url.replace('$id', this.urlId)).subscribe(result => {
        this.form.controls[this.fields.key].setValue(result[this.fields?.metaData['lookUpKey']]);
      });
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

  setUniqueName() {
    if (this.form?.controls?.[this.fields.key]?.errors && this.fields.metaData['appendText']) {
      let uniqueName = Utility.addUniqueName(this.form?.controls?.[this.fields.key].value, this.fields.metaData['appendText']) || '';
      this.form.controls[this.fields.key].setValue(uniqueName);
      return;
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
        let error = this.fields.metaData.error;
        this.form.setErrors({ 'incorrect': true });
        this.service.getBaseURL(url).subscribe({next: result => {
          if ((result && typeof (result) === 'boolean') || (result && typeof (result) === 'object' && result.results && result.results.length > 0)) {
            if (this.fields.metaData?.extraError && this.fields.metaData?.extraErrorKey) {
              error += this.fields.metaData.extraError + result.results[0][this.fields.metaData.extraErrorKey];
            }
            this.form.controls[this.fields.key].setErrors({ 'customError': error });
            this.form.controls[this.fields.key].markAsDirty();
            this.setUniqueName();
          } else {
            this.enableFormOnNameMatch();
          }
          this.cdr.detectChanges();
        }, error: error => {
          if(error?.error) {
            this.form.controls[this.fields.key].setErrors({ 'customError': error });
            this.form.controls[this.fields.key].markAsDirty();
            this.setUniqueName();
          }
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
              this.setvalue(sum, this.fields.metaData['lookUp']['lookUpKey']);
            }
          } else {
            this.setvalue(res, this.fields.metaData['lookUp']['lookUpKey']);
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
            .pipe(debounceTime(500), skip(this.form['isEditForm'] ? 1 : 0))
            .subscribe(async (change) => {
              if (change) {
                let isChangeDataValid = true;
                const isDisableAutopopulateOnEdit = this.fields.metaData['setValueBasedOnKeysValue']['isDisableAutopopulateOnEdit'];
                change.some(el => { if (!el) { isChangeDataValid = false; return isChangeDataValid } });
                if (this.fields.metaData['setValueBasedOnKeysValue']['setRoRevenueValue']) {
                  const value = await this.utilsService.getRORevenueValue(isChangeDataValid, lookUpKeys, this.form, this.fields);
                  if (value) {
                    this.setvalue(value);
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
                        this.setvalue(autoPopulateValue);
                        if (this.fields.metaData['setValueBasedOnKeysValue']['disable']) {
                          this.form.controls[this.fields.key].disable();
                        }
                        this.cdr.detectChanges();
                      }
                    });
                  } else {
                    this.setvalue(null);
                    this.form.controls[this.fields.key].disable();
                  }
                }
                if (this.fields.metaData.setValueBasedOnKeysValue?.setName) {
                  if (change?.[0]?.name) {
                    this.setvalue(change[0].name);
                  } else {
                    this.setvalue(null);
                  }
                }
              }
            });
        }
      }
    }
  }

  setvalue(value: string | number, key = this.fields.key) {
    this.form.controls[key].setValue(value);
    this.form.controls[key].markAsDirty();
  }

  setByParentValue() {
    if (this.fields.metaData?.setParentValue) {
      let parentVal = this.form.controls[this.fields.metaData?.setParentValue].value;
      parentVal = parentVal?.label ?? parentVal?.name ?? '';
      if (this.fields.metaData?.format) {
        let formatValue = '';
        this.fields.metaData.format.forEach(struct => {
          switch (struct) {
            case 'value': formatValue += parentVal + '_';
              break;
            case 'timeStamp': formatValue += format(new Date(), 'ddMMMyy HH:mm:ss');
              break;
          }
        });
        this.setvalue(formatValue);
      } else {
        this.setvalue(parentVal);
      }
    }
  }

  ngOnDestroy(): void {
    if (this.changeListenerSubscriber) {
      this.changeListenerSubscriber.unsubscribe();
    }
    if (this.changeListnerSubscriberForText) {
      this.changeListnerSubscriberForText.unsubscribe();
    }
    this.fields.disabled = false;
    if (this.subscription_1) {
      this.subscription_1.unsubscribe();
    }
    if (this.subscription_2) {
      this.subscription_2.unsubscribe();
    }
    if (this.subscription_3) {
      this.subscription_3.unsubscribe();
    }
  }
} 
