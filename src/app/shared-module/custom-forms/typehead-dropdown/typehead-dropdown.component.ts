import { Component, Input, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef, OnDestroy, Injector } from '@angular/core';
import { debounceTime, distinctUntilChanged, startWith, pairwise } from 'rxjs/operators';
import { ApiService } from 'src/app/_services/api.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { UtilsService } from 'src/app/_services/utils.service';
import { ParentComponent } from 'src/app/shared-module/parent/parent.component';
import { Utility } from 'src/app/_helper/utils';
import { fromEvent, lastValueFrom, Observable, Subscription } from 'rxjs';
import { addDays, toDate, isFuture, isPast, isToday } from 'date-fns/esm';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-typehead-dropdown',
  templateUrl: './typehead-dropdown.component.html',
  styleUrls: ['./typehead-dropdown.component.scss']
})
export class TypeheadDropdownComponent extends ParentComponent implements AfterViewInit, OnDestroy {
  @Input() darkTheme: boolean;
  @ViewChild('dropDown') dropDown: ElementRef;
  show = false;
  options: any = [];
  valueDropDown: any;
  initial_state = true;
  initial_value = true;
  fetchDropdOwnData = false;
  urlId: any;
  activeUrl: any;
  urlVal: any;
  initialLookUp = false;
  initialValue;
  dialogListenerSubscriber : Subscription;
  dynamicValueChanger = false;
  dataSubscription: Subscription;
  showValue = '';
  checkForCustomNameField = false;
  tooltipText: string;
  subscription_1: Subscription;
  subscription_2: Subscription;
  subscription_3: Subscription;
  subscription_4: Subscription;
  subscription_5: Subscription;
  subscription_6: Subscription;
  mouseDownClickOutsideObservable: Observable<Event> = null;
  clickOutsideSubscription: Subscription;
  
  constructor(private service: ApiService,
    private route: Router,
    private cdr: ChangeDetectorRef,
    private utilsService: UtilsService,
    public utilService: UtilsService,
    private dataShare: DataShareService,
    private injector: Injector) {
    super(injector);
  }

  ngAfterViewInit() {
    this.currentMetaData = this.fields?.metaData ?? {};
    [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.route.url.split("?")[0]);
    if (!this.fields.url && this.fields.options) {
      this.options = this.fields.options;
    }
    this.setValueBasedOnUrl();
    this.setInitialValueDynamically();
    this.setDefaultValue();
    this.setDefaultValueSelf();
    this.setSearchFilterByKey();
    this.setValueByKey();
    this.setValueOnRouteMatch();
    this.setValueIfFieldHasLookUp();
    this.setValueByUrlParams();
    this.setDisableUntilEntered();
    this.setSearchFilterByLocalStorageKey();
    this.addParamsInURlByKey();
    this.addDateRangeParamsInUrl();
    this.showErrorIfInitialChanged();
    this.setDisableBasedOnOtherFields(this.fields, this.form);
    this.setDefaultLoggedInOrgUser();
    this.setUrlByExternalApi();
    this.sharedValueByShareService();
    this.getValueByShareService();
    this.setDynamicFilters();
    this.processValueUsingValueListener();
    this.setDefaultLoggedInUser();
    if (this.form) {
      setTimeout(() => {
        if(!this.form['isEditForm']) {
          const value = async () => await this.utilsService.setInitialValueFromDropdown(this.fields,this.form);
          value().then(data => {
            if(data) {
              if(this.form && this.form.controls && this.form.controls[this.fields.key] && !this.form.controls[this.fields.key].value) {
                this.form.controls[this.fields.key].setValue(data);
                this.setValueOnChange();
              }
            }
          });
        } else {
          this.initialValue = this.form.controls[this.fields.key].value;
          this.setMandatoryBasedOnFieldData();
        }
      }, 1000);
    }
    this.subscription_1 = this.form.controls[this.fields.key]
      .valueChanges
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(result => {
        if (result) {
          this.setSessionValue();
          this.setValueOnChange();
        } else {
          this.valueDropDown = {};
          this.initial_state = true;;
        }
        this.showValue = this.getValue();
        this.setTooltipText(result);
        this.cdr.detectChanges();
      });
      setTimeout(() => {
        this.showValue = this.getValue();
        this.cdr.detectChanges();
      }, 500);

    // Add the All option if selected in metadata
    if (this.fields['metaData']['showAll']) {
      this.options.push({ id: 0, name: 'All' });
    }
    if (this.form.controls[this.fields.key].value) {
      this.setValueOnChange();
    }

    if (this.fields.metaData && this.fields.metaData.disableByDefault) {
      this.fields.disabled = true;
      this.form.controls[this.fields.key].disable();
    }

    if (this.fields.metaData && this.fields.metaData.dynamicValueChanger) {
      this.dynamicValueChanger = true;
    }

    if (this.fields?.metaData?.customNameField) {
      this.checkForCustomNameField = true;
    }

    this.cdr.detectChanges();
  }

  setValueOnRouteMatch() {
    if (this.fields.metaData['disableBasedOnRoute']) {
      let urls = Object.keys(this.fields.metaData)
      urls = urls.filter(el => el !== 'disableBasedOnRoute');
      let fieldUrl;
      if (this.form['isEditForm'] && this.fields?.metaData?.editUrl) {
        fieldUrl = this.fields.metaData.editUrl;
      } else {
        fieldUrl = this.fields.url;
      }
      // URL to Match 
      let urlToMatch;
      urlToMatch = this.route.url.split('/');
      let id = urlToMatch.pop();
      urlToMatch = urlToMatch.join('/');
      if (urls.includes(urlToMatch)) {
        let url = `${fieldUrl}${this.fields.metaData[urlToMatch]['param']}=${id}`;
        if(this.fields.metaData?.[urlToMatch]?.['setParams']) {
          this.params[this.fields.metaData?.[urlToMatch]?.param] = id;
          return;
        }
        if (this.fields?.metaData?.[urlToMatch]?.['id']) {
          url = `${fieldUrl}${this.fields.metaData[urlToMatch]['param']}=${this.fields.metaData[urlToMatch]['id']}`;
        }
        if (url.includes('?createRightPane')) {
          url = url.slice(0, url.indexOf('?createRightPane'));
        }
        this.service.getBaseURL(url).subscribe(data => {
          if (data?.results?.[0]?.id) {
            this.form.controls[this.fields.key].setValue(data.results[0]);
            this.form.controls[this.fields.key].disable();
            this.fields.disabled = true;
          } else if (data?.results?.length === 0 && this.form['isEditForm']) {
            this.form.controls[this.fields.key].disable();
            this.fields.disabled = true;
          }
        });
      }
    }
  }

  setUrlByExternalApi() {
    if (this.fields?.metaData?.externalUrl && !this.form['isEditForm']) {
      lastValueFrom(this.service.getBaseURL(this.fields.metaData.externalUrl.replace('$urlId', this.urlId))).then(result => {
        let id = this.utilService.getValueFromInfiniteDepth(this.fields.metaData.key, result);
        (id && !this.form.controls[this.fields.key]?.value) ? this.form.controls[this.fields.key].setValue({ id: result[this.fields.metaData.key] ?? id }) : true;
        this.form.controls[this.fields.key].markAsDirty();
      });
    }
  }

  setValueOnChange() {
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value
      && this.form.controls[this.fields.key].value.hasOwnProperty("id")
      && this.form.controls[this.fields.key].value.hasOwnProperty("name")) {
      const value = this.form.controls[this.fields.key].value;
      let dropDown = {};
      dropDown = {...value};
      if (this.fields.metaData && this.fields.metaData.hasOwnProperty('customNameField') && !value.hasOwnProperty(this.fields.metaData.customNameField)) {
        this.setIDName({ "id": this.form.controls[this.fields.key].value["id"] });
      }
      this.valueDropDown = dropDown;      
      this.checkForExistingData(this.valueDropDown);
      this.initial_state = false;
      this.setTooltipText(value);
    } else {
      if (this.form.controls && this.form.controls[this.fields.key]) {
        if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value.hasOwnProperty("id")
          && !this.form.controls[this.fields.key].value.hasOwnProperty("name") && !this.fields.metaData.hasOwnProperty("customNameField")) {
          this.setIDName({ "id": this.form.controls[this.fields.key].value["id"] });
        } 
        if (this.form.controls[this.fields.key].value && Number.isInteger(Number(this.form.controls[this.fields.key].value))) {
          this.setIDName({ "id": this.form.controls[this.fields.key].value });
        } 
        if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value.hasOwnProperty("name")
          && !this.form.controls[this.fields.key].value.hasOwnProperty("id")
          && this.fields.metaData?.isPlainValue) {
          this.setValue({ 'name': this.form.controls[this.fields.key].value['name'], "id": this.form.controls[this.fields.key].value['name'] });
        }
        if (Number.isInteger(Number(this.form.controls[this.fields.key]?.value?.["id"])) && this.fields.metaData?.['customNameField'] && this.form.controls[this.fields.key]?.value?.[this.fields.metaData['customNameField']]) {
          this.valueDropDown = this.form.controls[this.fields.key].value;
        }
        if (this.form.controls[this.fields.key].value && typeof this.form.controls[this.fields.key].value === "string") {
          if (this.fields.url.includes('constants')) {
            this.setIDName({ 'name': this.form.controls[this.fields.key].value, "id": this.form.controls[this.fields.key].value });
          } else if (this.fields.metaData?.isPlainValue) {
            this.setValue({ 'name': this.form.controls[this.fields.key].value, "id": this.form.controls[this.fields.key].value });
          } else {
            if (this.fields.metaData && this.fields.metaData.hasOwnProperty('customNameField')) {
              let obj = {};
              obj[this.fields.metaData['customNameField']] = this.form.controls[this.fields.key].value;
              this.setIDName({ ...obj });
            } else {
              this.setIDName({ 'name': this.form.controls[this.fields.key].value });
            }
          }
        }
      }
      if (!this.dropDown) {
        this.valueDropDown = { 'name': this.form.controls[this.fields.key].value };
        this.initial_state = false;
      }
    }
    this.showValue = this.getValue();
    this.cdr.detectChanges();
  }

  // Show an error if the pre-populated value has been changed by the user.
  showErrorIfInitialChanged() {
    if (this.fields.metaData && this.fields.metaData['showErrorIfInitialChanged']) {
      let initial_value = undefined;
      this.subscription_2 = this.form.controls[this.fields.key]
        .valueChanges
        .pipe(pairwise())
        .subscribe(([prev, next]) => {
          if (!initial_value) {
            initial_value = prev;
          }
          if (next['id'] !== initial_value['id']) {
            this.form.controls[this.fields.key].setErrors({ 'customError': this.fields.metaData['showErrorIfInitialChanged']['error'] });
          } else {
            this.form.controls[this.fields.key].setErrors(null);
          }
        })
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

  setValueIfFieldHasLookUp() {
    if (this.form.controls[this.fields.metaData['lookUp'] && this.fields.metaData['lookUp']['lookUpKey']]) {
      if (this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value) {
        this.lookUpValueChanger(this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value, true);
      }
      this.subscription_3 = this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].valueChanges.subscribe((value) => {
        value ? this.lookUpValueChanger(value) : this.lookUpValueChanger(null);
      });
    }
  }

  setValuesForLookUp(value, lookUp) {
    if (value && ((value.hasOwnProperty('id') && value.id) || Number.isInteger(value))) {
      if (Number.isInteger(value)) {
        value = { 'id': value };
      }
      let param = {};
      if (lookUp['param']) {
        param[lookUp['param']] = value.id;
        if (this.form.controls[this.fields.metaData['lookUp']['lookUpKeyValueField']]?.value['name'] === 'Campaign ad target') {
          this.form.controls[this.fields.metaData['lookUp']['lookUpKeyValueField']].value['name'] = 'goals';
        }
        if (this.fields.metaData['lookUp']['lookUpKeyValue'] && this.form.controls[this.fields.metaData['lookUp']['lookUpKeyValueField']].value &&
          this.form.controls[this.fields.metaData['lookUp']['lookUpKeyValueField']].value['name'] === this.fields.metaData['lookUp']['lookUpKeyValue']) {
          this.service.getBaseURL(lookUp['url'].toString().concat(this.service.toQueryParams(param))).subscribe(data => {
            if (this.fields.metaData['lookUp']['populateKey']) {
              if (data && data.results && data.results[0] && data.results[0][this.fields.metaData['lookUp']['populateKey']]) {
                if (data.results[0][this.fields.metaData['lookUp']['populateKey']].hasOwnProperty('id')){
                  this.form.controls[this.fields.key].setValue(data.results[0][this.fields.metaData['lookUp']['populateKey']]);
                  this.form.controls[this.fields.key].markAsTouched();
                  this.form.controls[this.fields.key].markAsDirty();
                }                  
              }
            } else {
              if (data && data.results && data.results[0] && data.results[0][this.fields.key]) {
                if (data.results[0][this.fields.key].hasOwnProperty('id')) {
                  this.form.controls[this.fields.key].setValue(data.results[0][this.fields.key]);
                  this.form.controls[this.fields.key].markAsTouched();
                  this.form.controls[this.fields.key].markAsDirty();
                }
              } else if (data && data.results && data.results[0] && lookUp['responseKeyField']) {
                this.form.controls[this.fields.key].setValue(this.utilsService.getValueFromInfiniteDepth(lookUp['responseKeyField'], data.results[0]));
                this.form.controls[this.fields.key].markAsTouched();
                this.form.controls[this.fields.key].markAsDirty();
              }
            }
            if (lookUp['disabled']) {
              this.fields.disabled = true;
            }            
            this.cdr.detectChanges(); 
          });
        } else {
          if (this.fields.metaData['lookUp']['lookUpKeyValue']) {
            return;
          }
          this.service.getBaseURL(lookUp['url'].toString().concat(this.service.toQueryParams(param))).subscribe(data => {
            const dataKey = lookUp.hasOwnProperty('dataKey') ? lookUp['dataKey'] : this.fields.key;
            if (data?.results?.[0]?.[dataKey]?.['id']) {
              if (!Utility.deepEqual(data.results[0][dataKey], this.form.controls[this.fields.key].value)) {
                this.setValue(data.results[0][dataKey]);
                this.form.controls[this.fields.key].markAsTouched();
                this.form.controls[this.fields.key].markAsDirty();
              }
            } else if(lookUp.hasOwnProperty('subDataKey') && data?.results?.[0]?.[dataKey]?.[lookUp['subDataKey']]) {
              this.setValue(data.results[0][dataKey][lookUp['subDataKey']]);
              this.form.controls[this.fields.key].markAsTouched();
              this.form.controls[this.fields.key].markAsDirty();
            } else {
              this.setValue(null);
              this.form.controls[this.fields.key].markAsTouched();
              this.form.controls[this.fields.key].markAsDirty();
            }
            if (lookUp['disabled']) {
              this.fields.disabled = true;
            }
          });
        }
      } else {
        // set meeting type and customer type
        if (this.form && !this.form['isEditForm']) {
          if (this.form.controls[this.fields.key].touched && this.form.controls[this.fields.key].dirty) {
            //this.setValue('');
          }
        }
        if (lookUp['url']) {
          this.service.getBaseURL(lookUp['url']).subscribe(data => {
            if (data && data.results && data.results[0] &&
              (this.form.controls[this.fields.key].value && JSON.stringify(data.results[0].id) !== JSON.stringify(this.form.controls[this.fields.key].value.id)) ||
              !this.form.controls[this.fields.key].value) {
              this.setValue(data.results[0]);
            }
          });
        }
        // set url for brand in lead create/edit
        this.setUrlByOtherField(lookUp, value.id, value);
      }
    } else if (value && this.fields?.metaData?.lookUp?.dateRangeLookUp) {
      if ((this.fields?.metaData?.lookUp?.['setValueForToday'] || this.fields?.metaData?.lookUp?.['setValueForPastDate'] || this.fields?.metaData?.lookUp?.['setValueForFuture'])
        && !this.form['isEditForm']) {
        if (this.fields?.metaData?.lookUp?.['setValueForToday'] && isToday(value[0])) {
          if ((!this.form.controls[this.fields.key].value || this.form.controls[this.fields.key].value.name !== this.fields.metaData.lookUp.setValueForToday.value.name)) {
            this.setValue(this.fields.metaData.lookUp.setValueForToday.value, true);
          }
        } else if (this.fields?.metaData?.lookUp?.['setValueForPastDate'] && isPast(value[0])) {
          if ((!this.form.controls[this.fields.key].value || this.form.controls[this.fields.key].value.name !== this.fields.metaData.lookUp.setValueForPastDate.value.name)) {
            this.setValue(this.fields.metaData.lookUp.setValueForPastDate.value, true);
          }
        } else if (this.fields?.metaData?.lookUp?.['setValueForFuture'] && isFuture(value[0])) {
          if (!this.form.controls[this.fields.key].value || this.form.controls[this.fields.key].value.name !== this.fields.metaData.lookUp.setValueForFuture.value.name) {
            this.setValue(this.fields.metaData.lookUp.setValueForFuture.value, true);
          }
        } else {
          this.setValue(null, true);
        }
      }
    } else {
      if (this.fields.metaData['disableByDefault']) {
        this.fields.disabled = true;
        this.form.controls[this.fields.key].disable();
      } else {
        this.fields.disabled = false;
        this.form.controls[this.fields.key].enable();
      }
      this.setValue('');
      this.setUrlByOtherField(lookUp, '', value);
    }
  }

  setUrlByOtherField(lookUp: any, id: string, value?: any) {
    if (lookUp['setUrl']) {
      let url = this.fields.metaData['lookUp']['fieldUrl'];
      if (lookUp['setUrlByName']) {
        let name = this.form.controls[this.fields.metaData['lookUp']['lookUpKey']] && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value['name'];
        if (name) {
          this.fields.disabled = false;
          url += url.includes('/?') ?  name + '&' :  name + '/?fields=id,name&';
        }
        else {
          this.fields.disabled = true;
          return;
        }
      } else if (lookUp['customParamKey']) {
        if (Array.isArray(lookUp['customParamKey'])) {
          lookUp['customParamKey'].forEach(el => {
            let id = this.form?.controls && this.form.controls[el['key']] && this.form.controls[el['key']].value ? this.form.controls[el['key']].value['id'] : undefined;
            if (id) {
              url = url + el['value'] + '=' + id + '&';
            }
          });
        } else {
          url = url + this.fields.metaData['lookUp']['customParamKey'] + '=' + id + '&';
        }
        this.fields.disabled = false;
      } else if (lookUp['wizardLookUpKey']) {
          const sessionStorageKey = lookUp.hasOwnProperty('wizardLookSessionStorageKey') ? lookUp['wizardLookSessionStorageKey'] : 'wizard';
          if (sessionStorage.getItem(sessionStorageKey)) {
            let wizard = JSON.parse(sessionStorage.getItem(sessionStorageKey));
            let id = lookUp?.lookUpNoId ? wizard[lookUp['wizardLookUpKey']] : wizard[lookUp['wizardLookUpKey']]['id'];
            url = url + lookUp['wizardLookUpCustomParamKey'] + '=' + id + '&';
          }
      } else if (this.form['isEditForm'] && lookUp['getCustomUrl']) {
        this.show = false;
        if (lookUp['getCustomUrl'].hasOwnProperty('url') && lookUp['getCustomUrl'].hasOwnProperty('key')) {
          let customUrl = lookUp['getCustomUrl']['url'];
          customUrl = customUrl + this.urlId;
          this.service.getBaseURL(customUrl).subscribe(result => {
            if (result['results'].length > 0) {
              let metaKey = lookUp['getCustomUrl']['key'].split('__');
              let data = result['results'][0];
              let metaData = data, metaValue: any, values = {};
              if (metaKey) {
                metaKey.forEach(key => {
                  metaValue = metaData[key]
                  metaData = metaValue;
                });
                if (metaValue.hasOwnProperty('id') && metaValue.hasOwnProperty('name')) {
                  values = { id: metaValue['id'], name: metaValue['name'] };
                  this.setValue(values, true);
                }
              }
            }
            else {
              this.setValue(null, true);
            }
          });
        }
      } else {
        url = url + lookUp['lookUpKey'] + '=' + id + '&';
      }
      if (lookUp['setUrlByField']) {
        url = this.fields.metaData['lookUp']['fieldUrl'];
        let field_url = this.form.controls[this.fields.metaData['lookUp']['lookUpKey']] && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value[this.fields.metaData['lookUp']['setUrlByField']];
        if (field_url) {
          this.fields.disabled = false;
          url = url + field_url + '/?fields=id,name' + (this.fields.metaData['lookUp']['additionalFields'] ?? '') +'&';
        }
        else {
          this.fields.disabled = true;
          return;
        }
      }
      if(this.fields.metaData['lookUp']['setDataFilterArray']){
        this.fields.metaData['lookUp']['setDataFilterArray'].find((element, index)=>{
          if(this.fields.metaData['lookUp']['setDataFilterArray'][index]['setDataFilterUrl']==this.activeUrl){
            return url = url + this.fields.metaData['lookUp']['setDataFilterArray'][index]['filterField'] + this.urlId +'&';
          }
        })
      }
      this.fields.url = url;
      if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value.hasOwnProperty("id")) {
        let url = this.fields.url.split('?fields')[0] + 'count/?fields' + this.fields.url.split('?fields')[1] + 'id='.concat(this.form.controls[this.fields.key].value['id']);
        this.service.getBaseURL(url).subscribe(result => {
          // This condition is used for the metric in goals creation
          if (result === 0) {
            this.setValue(null, true);
          }
        }, error => {
          if (error.status == 404) {
            let url = this.fields.url.split('?fields')[0] + '/?fields' + this.fields.url.split('?fields')[1] + 'id='.concat(this.form.controls[this.fields.key].value['id']);
            this.service.getBaseURL(url).subscribe(result => {
              // Dont add error condition
              if (result && result.hasOwnProperty('results') && result.results.length == 0) {
                this.setValue(null, true);
              }
            }); 
          }
        });
      }

      if (this.fields?.metaData && this.fields.metaData['lookUp'] && this.fields.metaData['lookUp']['setDataUsingUrl']) {
        this.service.getBaseURL(url).subscribe(result => {
          if (result?.results) {
            if (this.fields.metaData['lookUp']?.['checkForSingleValue'] && result.results.length === 1) {
              if (!this.form.controls[this.fields.key].value || this.form.controls[this.fields.key].value.id != result.results[0].id) {
                this.setValue(result.results[0], false);
              }
              return;
            }
            const currentValue = this.form?.controls && this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value.hasOwnProperty("id") ? this.form.controls[this.fields.key].value : '';
            if(currentValue) {
              const value = result.results.filter(el => el.id === currentValue.id);
              if (value && value[0]) {
                this.setValue(value[0], false);
              }
            }
          }
        });
      }
    } else if (lookUp?.withoutUrl) {
      if (value?.[lookUp?.setKey]) {
        this.setValue(value[lookUp.setKey], false);
      } else {
        this.setValue(null, false);
      }
    }
  }

  setDefaultValue() {
    setTimeout(() => {
      if (this.fields.metaData && this.fields.metaData['initialDefaultValue']
        && (this.form.controls[this.fields.key].value === undefined || this.form.controls[this.fields.key].value === null ||
          this.form.controls[this.fields.key].value === "") && (this.fields.metaData['initialDefaultValueOnEditForm'] || !this.form['isEditForm'])) {
        const valueMeta = this.fields.metaData['initialDefaultValue'];
        if (valueMeta['name'] && !valueMeta['id'] && this.fields.metaData['pkKey'] != 'name' && this.fields.url) {
          const url = this.fields.url + '&name=' + valueMeta['name'] + '&';
          lastValueFrom(this.service.getBaseURL(url)).then(result => {
            result?.results?.[0] ? this.setValue(result?.results?.[0], true) : '';
          });
        } else {
          this.setValue(this.fields.metaData['initialDefaultValue'], true);
        }
      }
    }, 500);
  }

  setDisableUntilEntered() {
    if (this.fields.metaData['disableUntilEnteredField']) {
      this.fields.disabled = true;
      this.subscription_4 = this.form.controls[this.fields.metaData['disableUntilEnteredField']].valueChanges.subscribe(value => {
        if (value) {
          this.fields.disabled = false;
          if (!this.form.controls[this.fields.key].value) {
            this.valueDropDown = this.fields.metaData['initialDefaultValue'];
            this.form.controls[this.fields.key].setValue(this.fields.metaData['initialDefaultValue']);
          }
        } else {
          this.fields.disabled = true;
          this.valueDropDown = '';
          this.form.controls[this.fields.key].setValue('');
        }
      })
    }
  }

  setDefaultValueSelf() {
    if (this.fields.metaData && this.fields.metaData['initialDefaultValueSelf'] && this.fields.metaData['initialDefaultValueSelfURL']
      && !this.form['isEditForm'] && (this.form.controls[this.fields.key].value === undefined || this.form.controls[this.fields.key].value === null ||
        this.form.controls[this.fields.key].value === "")) {
      let fields = "id,name";
      fields = this.fields.metaData["extraParams"] ? fields + ',' + this.fields.metaData["extraParams"].join() : fields;
      this.service.getBaseURL("core/users/me/?fields=" + fields).subscribe(result => {
        if (this.fields.metaData['lookUpKey']) {
          if (result && (!result.hasOwnProperty(this.fields.metaData['lookUpKey']) || (result.hasOwnProperty(this.fields.metaData['lookUpKey']) && !result[this.fields.metaData['lookUpKey']]))) {
            return;
          }
        }
        if (result && result.hasOwnProperty('id') && result.hasOwnProperty('name')) {
          const url = this.fields.metaData['initialDefaultValueSelfURL'];
          this.service.getBaseURL(url + result['id']).subscribe(data => {
            if (data && data.results.length > 0 && data.results[0]) {
              this.valueDropDown = '';
              this.setValue(data.results[0], true);
              if (this.fields.metaData['disable']) {
                this.form.controls[this.fields.key].disable();
              }
            }
          });
        }
      })
    }
  }

  setIDName(params) {
    if (params && Object.keys(params).length > 0) {
      const lookUp = this.fields.metaData['lookUp'];
      let url = this.fields.url;

      if (lookUp && lookUp['setUrlByField']) {
        url = this.fields.metaData['lookUp']['fieldUrl'];
        let field_url = this.form.controls[this.fields.metaData['lookUp']['lookUpKey']] && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value[this.fields.metaData['lookUp']['setUrlByField']];
        if (field_url) {
          this.fields.disabled = false;
          if (field_url === 'lineitem') {
            field_url = 'lineItem';
          }
          url = url + field_url + '/?fields=id,name&';
        }
        else {
          this.fields.disabled = true;
          return;
        }
      }

      if (this.fields.metaData && this.fields.metaData['disabledOnUpdate']) {
        this.form.controls[this.fields.key].disable();
      }

      this.fields.url = url.includes('$urlId') ? url.replace('$urlId', this.urlId) : url;
      this.service.getBaseURL(this.fields.url + this.service.toQueryParams(params)).subscribe(result => {
        if (result.results && result.results.length >= 0) {
          result.results.length > 0 && JSON.stringify(result.results[0]) !== JSON.stringify(this.valueDropDown) ? this.setValue(result.results[0]) : this.form.controls[this.fields.key].reset();
        }
      });
    }
  }

  setSearchFilterByKey() {
    if (this.fields.metaData && this.fields.metaData['filterByKey'] && this.fields.metaData['filterField']) {
      if (!this.form.controls[this.fields.metaData['filterByKey']]) {
        return;
      }
      const value = this.form.controls[this.fields.metaData['filterByKey']].value;
      if (value && (value.hasOwnProperty('id') || Array.isArray(value))) {
        if (Array.isArray(value)) {
          this.setParamsWithGetData({ [this.fields.metaData['filterField']]: value.map(el => el.id).join(',') });
        } else {
          this.setParamsWithGetData({ [this.fields.metaData['filterField']]: value.id });
        }
      }
      this.subscription_5 = this.form.controls[this.fields.metaData['filterByKey']].valueChanges
        .pipe(startWith(1), pairwise()).subscribe(
          ([prevValue, selectedValue]) => {
            if (selectedValue) {
              if (!this.form['isEditForm']) {
                if (this.form.controls[this.fields.key].touched && this.form.controls[this.fields.key].dirty) {
                  this.setValue(null, true);
                }
              }
              if (!prevValue && typeof selectedValue === 'object') {
                this.setParamsWithGetData({ [this.fields.metaData['filterField']]: selectedValue['id'] });
              }
              if (prevValue && (typeof prevValue === 'object' && prevValue.id !== selectedValue.id) 
                || (typeof prevValue === 'number' && prevValue !== selectedValue.id && prevValue !== 1)
                || (Array.isArray(selectedValue) && !selectedValue.length)) {
                this.setValue(null, true);
              }
              if ((prevValue === 1) || (prevValue && selectedValue && ((prevValue.hasOwnProperty('id')
                && selectedValue.hasOwnProperty('id') && prevValue.id !== selectedValue['id']) 
                || (Array.isArray(selectedValue) && selectedValue.length)))) {
                  if (Array.isArray(selectedValue)) {
                    this.setParamsWithGetData({ [this.fields.metaData['filterField']]: selectedValue.map(el => el.id).join(',') });
                    if (this.form.controls[this.fields.key].value?.id) {
                      let queryParams = Object.assign({ noPagination: true, id: this.form.controls[this.fields.key].value.id }, this.params);
                      this.service.getBaseURL(this.fields.url + this.service.toQueryParams(queryParams)).subscribe(result => {
                        if (!result?.length) {
                          this.setValue(null, true);
                        }
                      });
                    }
                  } else {
                    this.setParamsWithGetData({ [this.fields.metaData['filterField']]: selectedValue['id'] });
                  }
                if (selectedValue && !selectedValue.hasOwnProperty('id') && !isNaN(selectedValue)) {
                  this.setParamsWithGetData({ [this.fields.metaData['filterField']]: selectedValue });
                }
              }
            }
          }
        );
    }
    this.cdr.detectChanges();
  }

  setValueBasedOnUrl() {
    if (this.fields.metaData.hasOwnProperty('setValueBasedOnUrl') && this.fields.metaData['setValueBasedOnUrl']) {
      let urlExist = false, key;
      Object.keys(this.fields.metaData['setValueBasedOnUrl']).forEach(ele => { if (this.route.url.includes(ele)) { urlExist = true; key = ele; } })
      if (urlExist && this.fields.metaData && this.fields.metaData['setValueBasedOnUrl']
        && !this.form.controls[this.fields.key].value) {
        this.setValue(this.fields.metaData['setValueBasedOnUrl'][key], true);
      }
      this.disableOnUpdate();
    }
  }

  disableOnUpdate() {
    if (this.fields.metaData.hasOwnProperty('disabledOnUpdate') && this.fields.metaData['disabledOnUpdate'] && this.form.controls[this.fields.key].value) {
      if (!this.form.controls[this.fields.key].disabled) {
        this.fields.disabled = true;
        this.form.controls[this.fields.key].disable();
      }
    }
  }

  setValueByKey() {
    if (this.fields.metaData && this.fields.metaData['valueByKey'] && this.fields.metaData['valueFieldURL']
      && this.form.controls.hasOwnProperty(this.fields.metaData['valueByKey'])) {
        this.subscription_6 = this.form.controls[this.fields.metaData['valueByKey']].valueChanges.subscribe((value) => {
        if (value && value.hasOwnProperty("id")) {
          if ((this.fields.metaData.hasOwnProperty('allowValueChangeAfterValueSet') && this.fields.metaData['allowValueChangeAfterValueSet'])
            || (this.form.controls[this.fields.key].value === null || this.form.controls[this.fields.key].value === undefined)) {
              this.dynamicValueChanger = true;
            this.service.getBaseURL(this.fields.metaData['valueFieldURL'].toString().concat(value.id)).subscribe(result => {
              if (result && result.results.length > 0) {
                const field = result.results[0][this.fields.key];
                this.setValue(field, true);
                this.form.controls[this.fields.key].markAsDirty();
                this.disableOnUpdate();
              }
            });
          }
        } else {
          this.setValue(null, true);
          this.form.controls[this.fields.key].markAsDirty();
        }
      });
    }
    this.cdr.detectChanges();
  }

  setInitialValueDynamically() {
    if (this.fields.metaData && this.fields.metaData['initialDynamicValue']) {
      const dynamicSetValueMeta = this.fields.metaData['initialDynamicValue'];
      let filters = {};
      dynamicSetValueMeta['lookUps'].forEach(pair => {
        const controller = this.form.controls[pair['key']].valueChanges.subscribe((value) => {
          if (value && value.hasOwnProperty("id")) {
            filters[pair['field']] = value.id;
          }
        });
        if (controller) {
          controller.unsubscribe();
        }
      });
      this.service.getBaseURL(dynamicSetValueMeta['url'].concat(this.service.toQueryParams(filters))).subscribe(result => {
        if (result && result.results && result.results[0]) {
          this.setValue(result.results[0], true);
          if (this.fields.metaData['disableByDefault']) {
            this.fields.disabled = true;
            this.form.controls[this.fields.key].disable();
          }
        }
      });
    } 
  }

  addListener() {
    this.mouseDownClickOutsideObservable = fromEvent(document, 'mousedown');
    this.clickOutsideSubscription = this.mouseDownClickOutsideObservable.subscribe(e => {
      if (this.show) {
        if (this.dropDown && !this.dropDown.nativeElement.contains(event.target)) {
          this.show ? this.form.controls[this.fields.key].markAsTouched() : '';
          this.show = false;
          this.clickOutsideSubscription.unsubscribe();
        } else if (!this.show) {
          this.fetchDropdOwnData = false;
        }
        this.cdr.detectChanges();
      }
    });
  }

  getValue() {
    if (this.valueDropDown && this.fields.custome_display_key && this.valueDropDown.hasOwnProperty(this.fields.custome_display_key) && this.valueDropDown[this.fields.custome_display_key]) {
      return this.valueDropDown[this.fields.custome_display_key].charAt(0).toUpperCase() + this.valueDropDown[this.fields.custome_display_key].slice(1);
    } else if (this.valueDropDown && this.fields.metaData && this.fields.metaData['customNameField'] && this.valueDropDown.hasOwnProperty(this.fields.metaData['customNameField']) && this.valueDropDown[this.fields.metaData['customNameField']]) {
      return this.valueDropDown[this.fields.metaData['customNameField']].charAt(0).toUpperCase() + this.valueDropDown[this.fields.metaData['customNameField']].slice(1);
    } else if (this.valueDropDown && this.fields?.metaData?.appendField && this.valueDropDown[this.fields.metaData.appendField['field']] && this.valueDropDown['name']) {
      return this.valueDropDown[this.fields.metaData.appendField['field']] + ' - ' + this.valueDropDown['name'].charAt(0).toUpperCase() + this.valueDropDown['name'].slice(1);
    } else if (this.valueDropDown && this.valueDropDown['name']) {
      return this.valueDropDown['name'].charAt(0).toUpperCase() + this.valueDropDown['name'].slice(1);
    } else {
      return null;
    }
  }

  getData(params = {}) {
    if (this.next == null) {
      return;
    }
    params['start'] = this.next;
    const queryParams = Object.assign({}, params, this.params);
    
    const lookUp = this.fields.metaData['lookUp'];
    let url;
    if (this.form['isEditForm'] && this.fields?.metaData?.editUrl) {
      url = this.fields.metaData.editUrl;
    } else {
      url = this.fields.url;
    }
    if (lookUp && lookUp['setUrlByFieldInCreate']) {
      url = this.fields.metaData['lookUp']['fieldUrl'];
      let field_url = this.form.controls[this.fields.metaData['lookUp']['lookUpKey']] && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value[this.fields.metaData['lookUp']['setUrlByFieldInCreate']];
      if (field_url) {
        this.fields.disabled = false;
        url = url + field_url;
        url += (url.includes('/?') ? '&' : '/?') + 'fields=id,name&ordering=name&';
      }
      else {
        this.fields.disabled = true;
        return;
      }
    }
    if (lookUp && lookUp['disableOnLookUpEmpty']) {
      let value = this.form.controls[this.fields.metaData['lookUp']['lookUpKey']] && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value;
      if (!value) {
        this.fields.disabled = true;
        return;
      }
    }
    this.fields.url = url.includes('$urlId') ? url.replace('$urlId', this.urlId) : url;
    this.fetchDropdOwnData = false;

    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.service.getBaseURL(this.fields.url + this.service.toQueryParams(queryParams)).subscribe({ next: result => {                                  
      if (result['previous'] == null) {
        this.options = [];
      }
      if (this.fields?.metaData?.appendField) {
        if (result && result['results'] && this.fields['metaData'].hasOwnProperty('appendField')) {
          result['results'] = this.getAppendedData(result['results'], this.fields['metaData']['appendField']);
        }
      }
      this.options = this.options.concat(result['results']);
      if (this.fields?.metaData?.['ClientNameConventionPipeUsed']) {
        this.options = this.options.map((option) => {
          let obj = {
              ...option,
              id: option.id,
              name: ''
          };
          this.utilService.setClientNameConventionForSentence(option.name, true).then((value) => obj.name = value);
          return obj;
      });
      setTimeout(() => {
          this.options.sort(function(a, b) {
              if (a.name < b.name) {
                  return -1;
              }
              if (a.name > b.name) {
                  return 1;
              }
              return 0;
          });
      }, 0);
      }
      if (this.fields['metaData']['showAll']) {
        let firstOption = { id: 0, name: 'All' };
        this.options.splice(0, 0, firstOption);
      }
      if (result['next'] !== null) {
        this.next += 10;
      } else {
        this.next = null;
      }
      this.fetchDropdOwnData = true;
      this.cdr.detectChanges();
    }, error: (error: HttpErrorResponse) => {
      this.options = [];
      this.next = null;
      this.fetchDropdOwnData = true;
    }});
  }

  search(search) {
    this.params['search'] = Utility.getUrlasciiEnoded(search);
    if (this.fields.url && this.show) {
      this.next = 0;
      this.getData();
    }
  }

  setValueFromDropdown(value) {
    // Show warning before changing value and check if value selected is not empty plus different from initial value of field
    if (this.fields && this.fields.metaData && this.fields.metaData['showWarningBeforeEditingData'] && this.form['isEditForm']
      && (JSON.stringify(value) !== JSON.stringify(this.valueDropDown)) &&
      (value?.id && this.initialValue && this.initialValue.hasOwnProperty('id') && this.initialValue['id'] !== value['id'])) {
      this.dialogListenerSubscriber = this.utilsService.showDialogBox(this.fields.metaData['showWarningBeforeEditingData']).subscribe(res => {
        if (res) {
          this.setAfterConfirm(value);
        }
      });
    } else {
      this.setAfterConfirm(value);
    }
  }

  setAfterConfirm(value) {
    if (!this.initial_value && this.form['isEditForm'] && this.fields?.metaData?.popupOnChange) {
      this.dataShare.showDialogBox({
        icon: "icon2-warning",
        title:  this.fields?.metaData?.popupTitle,
        message: this.fields?.metaData?.popupMsg,
        actions: [
          {
            text: "Cancel",
            class: "btn btn-light btn-lg sbh-14 d-color me-2",
            onClick: () => {
              this.form.controls[this.fields.key].markAsTouched();
              return;
            }
          }, {
            text:  this.fields?.metaData?.popupBtn,
            class: "btn btn-primary sbh-14 btn-lg",
            onClick: () => {
              this.form.controls[this.fields.key].markAsTouched();
              this.form.controls[this.fields.key].markAsDirty();
              this.setValue(value, false);
            }
          }
        ]
      });
    } else {
      this.form.controls[this.fields.key].markAsTouched();
      this.form.controls[this.fields.key].markAsDirty();
      this.setValue(value, false);
    }
  }

  setValue(value, dynamic = true) {
    this.initial_state = false;
    if (!dynamic && (JSON.stringify(value) === JSON.stringify(this.valueDropDown) || 
      !this.fields.metaData?.customNameField && value?.id === this.valueDropDown?.id) && !this.dynamicValueChanger) {
      this.valueDropDown = '';
      this.form.controls[this.fields.key].setValue(null);
      if (this.fields.required) {
        this.form.controls[this.fields.key].setErrors({ 'required': true });
      }
    } else if (this.dynamicValueChanger || (JSON.stringify(value) !== JSON.stringify(this.valueDropDown))
      || (JSON.stringify(value) !== JSON.stringify(this.form.controls[this.fields.key].value))) {
      this.valueDropDown = value;
      this.showValue = this.getValue();
      this.form.controls[this.fields.key].setValue(value);
    }
    if (!dynamic) {
      this.show = false;
    }
    if (this.fields.metaData && this.fields.metaData.dynamicFormLoading) {
      this.setValuesForDynamicFormLoading(this.fields.metaData.dynamicFormLoading);
    }
    this.initial_value = false;
  }

  setValuesForDynamicFormLoading(formData) {
    if (formData.storageType == "sessionStorage" && formData.storageKey && Array.isArray(formData.storageKey)) {
      formData.storageKey.forEach(element => {
        let displayData = JSON.parse(sessionStorage.getItem(element));
        formData.lookupKeys.map(ele => {
          if (displayData.hasOwnProperty(ele)) {
            delete displayData[ele];
          }
        });
        sessionStorage.setItem(element, JSON.stringify(displayData));
      });
    }
  }

  scroll(event: any) {
    let obj = event.target;
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight / (obj.scrollHeight - obj.offsetHeight)) * 100 > 97) {
      this.getData();
    }
  }

  isSelect(opt) {
    const lookUpKey = this.fields?.metaData?.['pkKey'] ?? 'id';
    if (this.valueDropDown && (opt[lookUpKey] === this.valueDropDown[lookUpKey])) {
      return true;
    }
    return false;
  }

  setValueByUrlParams() {
    if (this.fields.metaData['setValueByUrlParams']) {
      let fields, url;
      if (this.route.url.includes(this.fields.metaData['routeURL'])) {
        fields = this.fields.metaData['fields'] ? this.fields.metaData['fields'] : '/?fields=id,name';
        url = this.fields.metaData['url'];
      } else if (this.fields.metaData['routeURL'].length > 0) {
        let index = this.fields.metaData['routeURL'].findIndex(ele => this.route.url.includes(ele.key));
        if (index > -1) {
          fields = this.fields.metaData['routeURL'][index]['fields'] ? this.fields.metaData['routeURL'][index]['fields'] : '/?field=id,name';
          url = this.fields.metaData['routeURL'][index]['url'];
        } else if (this.fields.metaData['rightClickEnable']) {
          this.dataShare.getRightClickEntityDetails().subscribe((details: any) => {
            let index = this.fields.metaData['routeURL'].findIndex(ele => details.url==ele.url);
            if (index > -1) {
              fields = this.fields.metaData['routeURL'][index]['fields'] ? this.fields.metaData['routeURL'][index]['fields'] : '/?field=id,name';
              url = this.fields.metaData['routeURL'][index]['url'];
              this.urlId = details.id;
            }
          })
        }
      }
      if (url) {
        this.service.getBaseURL(url + this.urlId + fields).subscribe(res => {
          if (this.fields.metaData['replaceKey']) {
            this.getNestedParam(res, this.fields.metaData['replaceKey'][0]);
            this.urlVal ? res[this.fields.metaData['replaceKey'][1]] = this.urlVal : '';
          }
          if (res) {
            this.form.controls[this.fields.key].setValue(res);
            this.disableOnUpdate();
          }
        });
      }
    }
  }

  getNestedParam(obj, param): any {
    Object.keys(obj).forEach(key => {
      if (key == param) {
        this.urlVal = obj[key];
      } else {
        if (typeof obj[key] === 'object' && obj[key] !== null) {
          this.getNestedParam(obj[key], param);
        } else {
          this.urlVal = undefined;
        }
      }
    })
  }

  setSearchFilterByLocalStorageKey() {
    if (this.fields.metaData && this.fields.metaData['localStorageKey'] && this.fields.metaData['localStorageKeyField']) {
      this.next = 0;
      if (this.fields.metaData['checkFromSessionStorage'] && this.fields.metaData['wizardLookSessionStorageKey']) {
        let storageKey = this.fields.metaData['wizardLookSessionStorageKey']
        let id = JSON.parse(sessionStorage.getItem(storageKey))[this.fields.metaData['localStorageKey']];
        this.params[this.fields.metaData['localStorageKeyField']] = typeof id == 'object' ? id?.id : id;
      } else {
        this.params[this.fields.metaData['localStorageKeyField']] = localStorage.getItem(this.fields.metaData['localStorageKey']);
      }
      if (this.params[this.fields.metaData['localStorageKeyField']] !== null) {
        this.getData();
      }
    }
  }

  setSessionValue() {
    if (this.fields.metaData && this.fields.metaData.setSessionValue) {
      let value;

      if (Number.isInteger(Number(this.form.controls[this.fields.key].value))) {
        value = this.form.controls[this.fields.key].value;
      } else {
        value = this.form.controls[this.fields.key].value?.['id'] ?? this.form.controls[this.fields.key].value?.['name'] ?? this.form.controls[this.fields.key].value;
      }

      sessionStorage.setItem(this.fields.metaData.setSessionValue, value);
    }
  }

  addParamsInURlByKey() {
    if (this.fields && this.fields.metaData && this.fields.metaData['addParamInUrlByKey']) {
      const lookUpKey = this.fields.metaData['addParamInUrlByKey']['lookUpKey'];
      const url = this.fields.metaData['addParamInUrlByKey']['url'];
      const valueMappings = this.fields.metaData['addParamInUrlByKey']['valueMappings'];
      const checkIfParentValueEmpty = this.fields.metaData['addParamInUrlByKey']['checkIfParentValueEmpty'];
      const parentKey = this.fields.metaData['addParamInUrlByKey']['parentKey'];
      if (lookUpKey && url && valueMappings) {
        if (this.form.controls[lookUpKey]) {
          this.subscription_6 = this.form.controls[lookUpKey].valueChanges.subscribe((value) => {
            if (value && typeof (value) === 'string' && valueMappings) {
              this.fields.url = url + valueMappings[value] + '&';
              this.addDateRangeParamsInUrl();
            }
            if (checkIfParentValueEmpty && this.form && this.form.controls && this.form.controls[parentKey]) {
              if (this.form && this.form['isEditForm']) {
                this.setUrlByOtherField(this.fields.metaData['lookUp'], value && value['id'] ? value['id'] : '');
              }
            }
          });
        }
      }
    }
  }

  checkForExistingData(value: any) {
    let meta = this.fields.metaData['checkIfValueSetExistInDropdown'];
    if (meta && value) {
      let warning = false, error = false;
      if (!Array.isArray(meta)) {
        meta = [{ ...meta, customWarning: this.fields?.metaData?.customWarning }];
      }
      meta.forEach((check: any) => {
        let condition = (value[check['key']] && !check['isCheckFalse']) || (!value[check['key']] && check['isCheckFalse']);
        if (condition) {
          if (check['setWarning']) {
            this.form.controls[this.fields.key]['warning'] = check.customWarning;
            warning = true;
          } else {
            this.form.controls[this.fields.key].setErrors({ 'customError': check['error'] });
            error = true;
          }
        }
      });
      if (!warning) {
        this.form.controls[this.fields.key]['warning'] = null;
      }
      if (!error) {
        this.form.controls[this.fields.key].setErrors(null);
      }
    }
  }

  setMandatoryBasedOnFieldData() {
    if (this.fields.metaData && this.fields.metaData['setMandatoryBasedOnFieldData']) {
      const lookUpKey = this.fields.metaData['setMandatoryBasedOnFieldData']['lookUpKey'];
      if(lookUpKey && this.form && this.form.controls && this.form.controls[lookUpKey] && this.form['isEditForm']) {
        const val = this.form.controls[lookUpKey].value;
        if (val) {
          this.fields['required'] = true;
        }
      }
    }
  }

  addDateRangeParamsInUrl() {
    if (this.fields && this.fields.metaData && this.fields.metaData['addExtraParamInUrl']) {
      const lookUp = this.fields.metaData['addExtraParamInUrl']
      if (Array.isArray(lookUp['customParamKey'])) {
        lookUp['customParamKey'].forEach(el => {
          if (el && el['type'] === 'Date' && el["minDate"]) {
            let date = addDays(toDate(new Date()), Number(el["minDate"]));
            let dateString = date.toISOString().split('T')[0];
            if (dateString && !this.fields.url.includes(el['key'])) {
              this.fields.url = this.fields.url + el['key'] + '=' + dateString + '&';
              if(this.fields.metaData['lookUp'] && this.fields.metaData['lookUp']['setUrl']) {
                this.fields.metaData['lookUp']['fieldUrl'] = this.fields.url;
              }
            }
          }
        });
      }
    }
  }

  setDefaultLoggedInOrgUser() {
    if (this.fields && this.fields.metaData && this.fields.metaData['setDefaultLoggedInOrgUser']) {
      this.service.getCurrentUserInfo().subscribe(user => {
        if (user && user.id) {
          lastValueFrom(this.service.getUserTeamDetails(user.id)).then(team => {
            if (team.results && team.results.length) {
              lastValueFrom(this.service.getSalesPersonId(team.results[0].user)).then(salesPersonId => {
                user['salesPersonId'] = salesPersonId.results[0].id;
                this.form.controls[this.fields.key].setValue(user);
                this.cdr.detectChanges();
              });

              this.service.getBaseURL(this.fields?.url).subscribe(dropdownItems => {
                if (dropdownItems.results.length == 1) {
                  this.form.controls[this.fields.key].disable();
                  this.cdr.detectChanges();
                }
              });
            }
          });
        }
      });
    }
  }

  setTooltipText(value) {
    this.tooltipText = this.fields?.metaData?.isFieldToolTip ? this.utilsService.getTooltipText(this.fields, value) : '';
  }

  ngOnDestroy() {
    if (this.changeListenerSubscriber) {
      this.changeListenerSubscriber.unsubscribe();
    }
    if (this.dialogListenerSubscriber) {
      this.dialogListenerSubscriber.unsubscribe();
    }
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    if(this.subscription_1) {
      this.subscription_1.unsubscribe();
    }
    if(this.subscription_2) {
      this.subscription_2.unsubscribe();
    }
    if(this.subscription_3) {
      this.subscription_3.unsubscribe();
    }
    if(this.subscription_4) {
      this.subscription_4.unsubscribe();
    }
    if(this.subscription_5) {
      this.subscription_5.unsubscribe();
    }
    if(this.subscription_6) {
      this.subscription_6.unsubscribe();
    }
    if(this.clickOutsideSubscription) {
      this.clickOutsideSubscription.unsubscribe();
    }
  }
}
