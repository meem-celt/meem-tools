import { Component, Injector, Input, OnDestroy } from '@angular/core';
import { UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { format, isSameDay } from 'date-fns/esm';
import { Subscription, combineLatest, lastValueFrom } from 'rxjs';
import { debounceTime, startWith } from 'rxjs/operators';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UserService } from 'src/app/_services/user.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { BaseInputField } from '../custom-forms/base-input.field';

@Component({
  selector: 'parent-app',
  template: ''
})
export class ParentComponent implements OnDestroy {
  isDisabled = false;
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  next = 0;
  params = {};
  dataShareService;
  apiService;
  routeService;
  changeListenerSubscriber: Subscription;
  changeListenerSubscriber2: Subscription;
  changeListenerSubscriber3: Subscription;
  changeListenerSubscriber4: Subscription;
  changeListenerSubscriber5: Subscription;
  changeListenerSubscriber6: Subscription;
  valueChangeCount = 0; // Do not remove. Used in eval_code.
  Utility = Utility;
  userService: UserService;
  initialFieldValue;
  currentMetaData = {};
  utilityService: UtilsService;
  Validators = Validators;
  
  constructor(private injectorObj: Injector,) {
    this.dataShareService = this.injectorObj.get(DataShareService);
    this.apiService = this.injectorObj.get(ApiService);
    this.routeService = this.injectorObj.get(Router);
    this.userService = this.injectorObj.get(UserService);
    this.utilityService = this.injectorObj.get(UtilsService);
  }

  getAppendedData(results, appendingData) {
    if (results && appendingData.hasOwnProperty('parentField') && appendingData.hasOwnProperty('field')) {
      results.map(x => x.name = x[appendingData['parentField']] && x[appendingData['parentField']][appendingData['field']] ? x[appendingData['parentField']][appendingData['field']] + ' - ' + x['name'] : x['name']);
    } else if (results && !appendingData.hasOwnProperty('parentField') && appendingData.hasOwnProperty('field')) {
      results.map(x => x.name = x[appendingData['field']] ? x[appendingData['field']] + ' - ' + x['name'] : x['name']);
    }
    return results;
  }

  setDisableBasedOnOtherFields(fields, form) {
    if (fields && fields.metaData && fields.metaData['disableBasedOnOtherFieldValues']) {
      let lookUpKey = fields.metaData['disableBasedOnOtherFieldValues']['lookUpKey'];
      let lookUpValue = fields.metaData['disableBasedOnOtherFieldValues']['lookUpValue'];

      lookUpKey = Array.isArray(lookUpKey) ? lookUpKey : [lookUpKey];
      lookUpValue = Array.isArray(lookUpValue) ? lookUpValue : [lookUpValue];
      let isDisabled: boolean = false;

      lookUpKey.forEach((key, index) => {
        if (form && form.controls && form.controls.hasOwnProperty(key)) {

          this.changeListenerSubscriber2 = form.controls[key].valueChanges.subscribe((value) => {
            if (form.controls[key].value && form.controls[key].value.toString() == lookUpValue[index]) {
              if (fields.metaData['disableBasedOnOtherFieldValues']['disableOnUpdate']) {
                form.controls[fields.key].disable();
                fields.disabled = true;
              }
            } else {
              form.controls[fields.key].enable();
              fields.disabled = false;
            }
            value = value && value.hasOwnProperty('name') ? value['name'] : value;
            if (fields.metaData['disableBasedOnOtherFieldValues']['setName'] && fields.metaData['disableBasedOnOtherFieldValues']['appendText']) {
              form.controls[fields.key].setValue(Utility.addUniqueName(value, fields.metaData['disableBasedOnOtherFieldValues']['appendText']))
            }
            if (value === lookUpValue[index]) {
              form.controls[fields.key].reset();
              if (fields.metaData['disableBasedOnOtherFieldValues']['value']) {
                const value = fields.metaData['disableBasedOnOtherFieldValues']['value'];
                form.controls[fields.key].setValue(value);
              }
              if (fields.metaData['disableBasedOnOtherFieldValues']['disableOnUpdate']) {
                form.controls[fields.key].disable();
                form.controls[fields.key].markAsDirty();
                isDisabled = true;
              }
            } else {
              if (!isDisabled || form.controls[fields.key].disabled) {
                form.controls[fields.key].enable();
              }
            }
          });
        }
      })
    }
  }

  checkMinValidation(fields: BaseInputField<any>, form: UntypedFormGroup, editValue: Date, minDate: Date, startDate: Date, single = false) {
    if (minDate && minDate > startDate && (!editValue || !isSameDay(editValue, startDate))) {
      let displayMinDate = format(new Date(minDate), "dd MMM' ''").concat(format(new Date(minDate), 'yy'));
      let displayEditValue = editValue ? format(new Date(editValue), "dd MMM' ''").concat(format(new Date(editValue), 'yy')) : '';
      form.setErrors({ 'customError': (single ? fields.label : 'Start Date') + ' cannot be before ' + displayMinDate + (editValue ? ' except ' + displayEditValue : '') });
      form.controls[fields.key].setErrors({ 'customError': (single ? fields.label : 'Start Date') + ' cannot be before ' + displayMinDate + (editValue && !isSameDay(minDate, editValue) ? ' except ' + displayEditValue : '') });
      return true;
    }
    form.setErrors(null);
    form.controls[fields.key].setErrors(null);
    return false;
  }

  checkMaxValidation(fields: BaseInputField<any>, form: UntypedFormGroup, editValue: Date, maxDate: Date, endDate: Date) {
    if (maxDate && maxDate < endDate && (!editValue || editValue != endDate)) {
      let displayMaxDate = format(new Date(maxDate), "dd MMM' ''").concat(format(new Date(maxDate), 'yy'));
      let displayEditValue = editValue ? format(new Date(editValue), "dd MMM' ''").concat(format(new Date(editValue), 'yy')) : '';
      form.setErrors({ 'customError': 'End Date cannot be after ' + displayMaxDate + (editValue ? ' except ' + displayEditValue : '') });
      form.controls[fields.key].setErrors({ 'customError': 'End Date cannot be after ' + displayMaxDate + (editValue && !isSameDay(maxDate, editValue) ? ' except ' + displayEditValue : '') });
      return true;
    }
    form.setErrors(null);
    form.controls[fields.key].setErrors(null);
    return false;
  }

  setParamsByMeta(metaData, res) {
    const meta = metaData?.[res.key] ?? {};
    if (meta?.['mapKey'] && meta['valueKey']) {
      if (res?.data?.hasOwnProperty(meta['valueKey']) || Array.isArray(res.data)) {
        const value = res?.data?.hasOwnProperty(meta['valueKey']) ? res.data[meta['valueKey']] : Array.isArray(res.data) ? res.data.map(el => el[meta['valueKey']]) : '';
        this.setParamsWithGetData({ [meta.mapKey]: value });
      }
      if (meta['valueType'] === 'date' && Utility.isValidDate(res.data)) {
        let date = Utility.dateFormat(res.data);
        date = date.includes(',') ? date.concat(',' + date) : date;
        this.setParamsWithGetData({ [meta.mapKey]: date + ',' + date });
      }
    }
  }

  resetValueBasedOnCount() {
    if (this.form?.controls?.[this.fields.key]?.value && this.fields.url) {
      let value = this.form.controls[this.fields.key].value;
      let params = {};
      const paramsKey = (this.fields?.custome_display_key) ? this.fields.custome_display_key : (this.fields?.metaData?.['customNameField']) ? this.fields.metaData['customNameField'] : (value?.['id']) ? value.id : (value?.['name']) ? value.name : '';
      if(paramsKey) {
        params[paramsKey] = value.hasOwnProperty(paramsKey) ? value[paramsKey] : typeof(value) === 'string' ? value : '';
        const url = this.fields.url.split('?fields')[0] + 'count/?fields' + this.fields.url.split('?fields')[1] + this.apiService.toQueryParams(params) + '&';
        lastValueFrom(this.apiService.getBaseURL(url + this.apiService.toQueryParams(this.params))).then(result => {
          if (result === 0) {
            this.form.controls[this.fields.key].setValue(null);
          }
        }).catch(error => {
          this.form.controls[this.fields.key].setValue(null);
        });
      }
    }
  }
  
  getValueByShareService() {
    if (this.fields?.metaData?.enableShareData) {
      this.changeListenerSubscriber5 = this.dataShareService.getSessionValue().subscribe(res => {
        if (res && this.fields?.metaData?.hasOwnProperty('setDynamicFiltersBySharingData')) {
          this.setParamsByMeta(this.fields.metaData['setDynamicFiltersBySharingData'], res);
        }
        if (res && this.fields?.metaData?.hasOwnProperty('evalBySharingData') && this.fields.metaData['evalBySharingData']?.['eval']) {
          eval(this.fields.metaData['evalBySharingData']['eval']);
          }
      });
    }
  }

  sharedValueByShareService() {
    if (this.fields?.metaData?.shareValueBySharedService && this.form?.controls?.[this.fields.key]) {
      this.dataShareService.toggleSessionValue({ 'key': this.fields.key, 'data': this.form.controls[this.fields.key]?.value ?? {} });
      this.changeListenerSubscriber3 = this.form.controls[this.fields.key].valueChanges.subscribe(res => {
        this.dataShareService.toggleSessionValue({ 'key': this.fields.key, 'data': res });
      });
    }
  }

  setDynamicFilters() {
    let dynamicFiltersMeta = this.fields?.metaData?.['setDynamicFilters'];
    if (dynamicFiltersMeta) {
      Object.keys(dynamicFiltersMeta).forEach(el => {
        const meta = dynamicFiltersMeta[el];
        if (meta?.mapKey && meta?.valueKey && this.form?.controls?.[el]) {
          if(this.form?.controls?.[el]?.value) {
            this.setParamsByMeta(this.fields.metaData['setDynamicFilters'], { 'key': el, 'data': this.form?.controls?.[el].value });
          }
          this.changeListenerSubscriber4 = this.form.controls[el].valueChanges.subscribe(value => {
            if (value) {
              this.setParamsByMeta(this.fields.metaData['setDynamicFilters'], { 'key': el, 'data': value });
              if (this.form.controls[el]?.touched && this.form.controls[el]?.value) {
                this.form.controls[this.fields.key].setValue(null);
              }
            }
          });
        }
      });
    }
  }

  setParamsWithGetData(params) {
    this.next = 0;
    Object.assign(this.params, params);
  }

  processValueUsingValueListener() {
    if (this.fields.metaData?.processValueUsingValuelistner && (!this.fields.metaData?.noEdit || !this.form['isEditForm'])) {
      const lookUpKeys = this.fields.metaData?.processValueUsingValuelistner?.lookUpKeys;
      const eval_code = this.fields.metaData?.processValueUsingValuelistner?.eval;
      let lookUpKeysChangeListener = {};
      lookUpKeys.forEach((field: string) => {
        if (field && this.form?.controls?.[field]) {
            const tempValue = this.form.controls[field].value ?? null;
            lookUpKeysChangeListener[field] = this.form.controls[field].valueChanges.pipe(startWith(tempValue));
          }
      });
      const skipCount = this.form.get("id") && this.form.get("id").value && Number.isInteger(this.form.get("id").value) ? 1 : 0;
      let first = true;
      this.changeListenerSubscriber = combineLatest(lookUpKeysChangeListener)
      .pipe(debounceTime(first ? 0 :500))
      .subscribe(change => {
          this.dataShareService.setLoaderState({ loading: true, loaderPosition: 50 });
          let form = this.form;
          let fields = this.fields;
          let Utility = this.Utility;
          let api = this.apiService;
          let dataShare = this.dataShareService;       
          let Validators = this.Validators;
          eval(eval_code);  
          first = false;
          setTimeout(() => {
            this.dataShareService.setLoaderState({ loading: false });
          }, 50);
        });
    }
  }

  setDefaultLoggedInUser() {
    if (this.fields && this.fields.metaData && this.fields.metaData['setDefaultLoggedInUser']) {
      this.apiService.getBaseURL(eval(this.fields.metaData?.["url"])).subscribe(salesPerson => {
        if (salesPerson.results.length) {
          this.form.controls[this.fields.key].setValue(salesPerson.results?.[0]);
        }
      });
    }
  }
  
  isLegendVisible = () => this.fields?.metaData?.['showLegends'];

  toggleMandatoryBasedOnFieldData() {
    if (this.fields?.metaData?.['toggleMandatoryBasedOnFieldData']) {
      const lookUpKey = this.fields.metaData['toggleMandatoryBasedOnFieldData']['lookUpKey'];
      if (this.form?.controls?.[lookUpKey]) {
        this.form.controls[lookUpKey].valueChanges.subscribe(change => {
          let check: boolean;
          if (this.fields.metaData['toggleMandatoryBasedOnFieldData']?.['inequalityValue']) {
            check = change?.name != this.fields.metaData['toggleMandatoryBasedOnFieldData']['value'];
          } else {
            check = change?.name == this.fields.metaData['toggleMandatoryBasedOnFieldData']['value'];
          }
          if (check) {
            this.utilityService.toggleValidators(this.form, this.fields, [Validators.required], "add");
          } else {
            this.utilityService.toggleValidators(this.form, this.fields, [Validators.required], "remove");
          }
        })
      }
    }
  }

  ngOnDestroy(): void {
    if (this.changeListenerSubscriber) {
      this.changeListenerSubscriber.unsubscribe();
    }

    if (this.changeListenerSubscriber2) {
      this.changeListenerSubscriber2.unsubscribe();
    }

    if (this.changeListenerSubscriber3) {
      this.changeListenerSubscriber3.unsubscribe();
    }

    if (this.changeListenerSubscriber4) {
      this.changeListenerSubscriber4.unsubscribe();
    }
    
    if (this.changeListenerSubscriber5) {
      this.changeListenerSubscriber5.unsubscribe();
    }
  }
}
