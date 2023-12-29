import { Injectable } from '@angular/core';
import { FormArray, FormGroup, UntypedFormGroup } from '@angular/forms';
import { combineLatest, debounceTime, distinctUntilChanged, forkJoin, lastValueFrom, Observable, skip, startWith, Subscription, take } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Injectable({
  providedIn: 'root'
})
export class SimpleBulkOperationService {
  parentFormGroup: FormGroup;
  constructor(private fieldCS: FieldControlService,
    private utilService: UtilsService,
    private api: ApiService,
    private dataShare: DataShareService) { }

  setFormGroupData(event) {
    this.parentFormGroup = event;
  }  

  setChangeListener(lookUpKeys, formGroup) {
    let lookUpKeysChangeListeners = {};
    lookUpKeys.forEach((field: string) => {
      if (field && formGroup?.controls?.[field]) {
        lookUpKeysChangeListeners[field] = formGroup.controls[field].valueChanges.pipe(startWith(formGroup.controls[field].value));
      }
    });
    return lookUpKeysChangeListeners;
  }

  setParams(formGroup, meta) {
    let getParams = {};
    Object.keys(formGroup.getRawValue()).forEach(key => {
      getParams[key] = this.fieldCS.getProcessedData(formGroup.getRawValue()[key]);
    });
    if (meta?.paramMapping) {
      getParams = Utility.renameKeyWithNewName(meta.paramMapping, getParams, meta['isSkipSplitForParamMapping'] ?? []);
    }
    return getParams;
  }

  removeNonAssociatedData(extraMeta) {
    if (extraMeta?.secondFormGroup && extraMeta?.arrayField) {
      const formArray = (extraMeta.secondFormGroup.controls[extraMeta.arrayField] as FormArray);
      if (formArray) {
        formArray.clear();
      }
      let parentData = sessionStorage.getItem('wizard') ? JSON.parse(sessionStorage.getItem('wizard')) : null;
      if (parentData?.['data']) {
        sessionStorage.removeItem('wizard');
      }
    }
  }

  addValues(values, extraMeta) {
    for (let i = 0; i < values.length; i++) {
      this.addFgToFormArray(values[i], extraMeta);
    }
  }

  addFgToFormArray(value, extraMeta) {
    if (extraMeta?.secondFormGroup && extraMeta?.arrayField && extraMeta?.arrayFormField) {
      const formArray = (extraMeta.secondFormGroup.controls[extraMeta.arrayField] as FormArray);
      let fields = JSON.parse(JSON.stringify((extraMeta.arrayFormField)));
      this.fieldCS.populateValuesToFormFields(fields, value);
      let fg: FormGroup = this.fieldCS.toFormGroup(fields);
      this.fieldCS.setValueToFormControl(fg, fields, value);
      if(formArray) {
        formArray.push(fg);
      }
    }
  }

  isdateRange(form1_date_range, form2_date_range) {
    let isdateRange = false;
    if (form1_date_range && form2_date_range) {
      const [range1Start, range1End] = form1_date_range.split(',').map(date => new Date(date));
      const [range2Start, range2End] = form2_date_range.split(',').map(date => new Date(date));
      isdateRange = (range1Start <= range2End && range2Start <= range1End) ? true : false;
    }
    return isdateRange;
  }

  checkForMatching(arr, curr, prev) {
    return arr.some(el => (curr?.[el]?.['name'] && prev?.[el]?.['name'] && curr[el]['name'] !== prev[el]['name']) || !curr?.[el]?.['name'] || !prev?.[el]?.['name']) ? false : true;
  }

  checkForValidation(values, metaData) {
    let finalPayload = values; let isPayloadHasError = false;
    const validationMeta = metaData?.["checkForValidation"] ?? {};
    if (Array.isArray(values) && values.length > 0 && Object.keys(validationMeta).length > 0) {
      if (validationMeta?.['checkForUniqueValidation']) {
        const meta = validationMeta["checkForUniqueValidation"];
        let inValidIndexArr = [];
        finalPayload = values.reduce((responseArr, curr, index, values) => {
          let currentRow = curr; let isRowInValid = false;
          if (meta?.key && meta.value && curr.hasOwnProperty(meta?.key) && curr?.[meta.key]?.['name'] && meta.value.includes(curr[meta.key]['name'])) {
            if (!inValidIndexArr.includes(index)) {
              const duplicateCheckKeys = meta?.duplicateCheckKeys ?? [];
              values.forEach((value, arrInd) => {
                if (index !== arrInd && !inValidIndexArr.includes(arrInd)) {
                  const isInValid = this.checkForMatching(duplicateCheckKeys, curr, value) && this.isdateRange(curr.date_range, value.date_range);
                  if (isInValid) {
                    isRowInValid = true;
                    !inValidIndexArr.includes(index) ? inValidIndexArr.push(index) : '';
                    !inValidIndexArr.includes(arrInd) ? inValidIndexArr.push(arrInd) : '';
                  }
                }
              });
            } else {
              isRowInValid = true;
            }
          }
          if (isRowInValid && meta?.error) {
            isPayloadHasError = true;
            currentRow = { "over_all_errors": [meta.error] };
          }
          responseArr.push(currentRow);
          return responseArr;
        }, []);
      }
      if (validationMeta?.['checkForOverallSum']) {
        const meta = validationMeta["checkForOverallSum"];
        const sumOfArr = values.reduce((total, curr) => total + (!isNaN(curr?.[meta.key]) ? Number(curr[meta.key]) : 0), 0);
        const overAllSum = meta?.lookUpKeyForOverAllSum && (meta.lookUpKeyForOverAllSum).includes('__') ? this.utilService.getValueFromInfiniteDepth(meta.lookUpKeyForOverAllSum, values[0]) : 0;
        if (sumOfArr > overAllSum) {
          isPayloadHasError = true;
          finalPayload = { [meta.lookUpKeyForOverAllSum]: { 'over_all_errors': [meta.error] } };
        }
      }
    }
    return { isPayloadHasError: isPayloadHasError, finalPayload: finalPayload };
  }

  removeNonFieldErrors(element) {
    if (element?.['non_field_errors']) {
      element['non_field_errors'] = element['non_field_errors'].filter((el: any) => typeof el == 'object');
      element = Object.assign(element, ...element['non_field_errors']);
      delete element['non_field_errors'];
    }
    return element;
  }

  setErrForControl(control , errorArr) {
    control.setErrors({ 'customError': errorArr });
    control['customError'] = errorArr;
    control.markAsDirty();
    control.markAsTouched();
  }

  setErrorsForArr(errorArr: any[], formArray: FormArray, meta: any, parentFormGroup: UntypedFormGroup, singleIndex: number) {
    errorArr.forEach((response, index) => {
      index = singleIndex ?? response?.index ?? index;
      let fieldErrorListener: Observable<any>[] = [];
      const controls = formArray.controls?.[index]?.['controls'] ?? '';
      if (controls) {
        formArray.controls[index]['customError'] = [];
        const identifier = meta?.['updateFieldIdentifier'] ?? 'id';
        if (response.hasOwnProperty(identifier)) {
          controls[identifier].setValue(response[identifier]);
          if (meta?.['updateFieldsAfterSubmit'] && Array.isArray(meta['updateFieldsAfterSubmit'])) {
            setTimeout(() => {
              meta['updateFieldsAfterSubmit'].forEach(el => {
                controls[el] ? controls[el].setValue(response[el]) : '';
              });
            }, 500);
          }
        } else {
          response = response.hasOwnProperty('non_field_errors') ? this.removeNonFieldErrors(response) : response;
          Object.keys(response).map(errorField => {
            if (controls[errorField]) {
              this.setErrForControl(controls[errorField], response[errorField]);
              fieldErrorListener.push(controls[errorField].valueChanges.pipe(startWith(controls[errorField].value)));
            } else {
              errorField !== 'apiStatus' && errorField !== 'index' ? (Array.isArray(response[errorField]) ? formArray.controls[index]['customError'] = response[errorField] : formArray.controls[index]['customError'].push(response[errorField])) : '';
              if(formArray.controls[index]['customError'].length > 0) {
                formArray.controls[index].setErrors(formArray.controls[index]['customError'][0]);
                let subscription: Subscription = formArray.controls[index].valueChanges.pipe(debounceTime(500), distinctUntilChanged()).subscribe(el => {
                  const customErrArr = formArray.controls?.[index]?.['customError'] ?? [];
                  formArray.controls[index].setErrors(null);
                  formArray.controls[index]['customError'] = '';
                  if (meta?.['checkForValidation']?.['checkForUniqueValidation']?.['error']
                    && Array.isArray(customErrArr)
                    && customErrArr.includes(meta['checkForValidation']['checkForUniqueValidation']['error'])) {
                    const validationPayloadArr = this.checkForValidation(formArray.value, meta);
                    validationPayloadArr ? this.setErrorsForMultiInputFields(validationPayloadArr.finalPayload, formArray, meta, parentFormGroup) : '';
                    if (!validationPayloadArr?.finalPayload?.[index].hasOwnProperty('over_all_errors') && subscription) {
                      subscription.unsubscribe();
                    }
                  } else {
                    if (subscription) {
                      subscription.unsubscribe();
                    }
                  }
                });
              }
            }
          });
        }
      }
      if(fieldErrorListener.length > 0) {
        let subscription:Subscription = combineLatest(fieldErrorListener).pipe(skip(1), take(1), debounceTime(1000)).subscribe(res => {
          Object.keys(controls).forEach(el => {
            if (controls[el].status === 'INVALID') {
              controls[el].setErrors(null)
              controls[el]['customError'] = '';
              if (subscription) { subscription.unsubscribe() };
            }
          });
        });
      }
    });
  }


  setErrorsForMultiInputFields(errorArr, formArray, meta, parentFormGroup?, singleIndex?: number) {
    parentFormGroup = parentFormGroup ?? this.parentFormGroup;
    let isError = false;
    if (Array.isArray(errorArr)) {
      this.setErrorsForArr(errorArr, formArray, meta, parentFormGroup, singleIndex);
      isError = true;
    } else {
      Object.keys(errorArr).forEach(el => {
        if (Array.isArray(errorArr[el])) {
          this.setErrorsForArr(errorArr[el], formArray, meta, parentFormGroup, singleIndex);
          isError = true;
        } else if (typeof (errorArr[el]) === 'object') {
          Object.keys(errorArr[el]).forEach(errorField => {
            const control = parentFormGroup.controls[errorField];
            if (control && errorArr?.[el]?.[errorField]) {
              this.setErrForControl(control, errorArr[el][errorField]);
            } else {
              if(errorField === 'over_all_errors') {
                formArray.setErrors(errorArr[el][errorField])
                formArray['customErrors'] = errorArr[el][errorField];
                isError = true;
              }
            }
          });
        }
      });
    }
    if (isError && formArray) {
      formArray.valueChanges.subscribe(el => {
        if (formArray['customErrors']) {
          formArray.setErrors(null);
          formArray['customErrors'] = '';
          formArray['customWarning'] = '';
        }
      });
    }
  }

  async getTargetingData(data, targetingMeta) {
    let apiArray: Observable<any>[] = [];
    if (targetingMeta.url && targetingMeta.param_identifier && data.length > 0) {
      const is_param_identifier = data.some(el => !el[targetingMeta.param_identifier]);
      if(!is_param_identifier) {
        data.forEach(el => apiArray.push(this.api.getBaseURL(targetingMeta.url + el[targetingMeta.param_identifier])));
        await lastValueFrom(forkJoin(apiArray)).then(async targetingData => {
          if (targetingData && Array.isArray(targetingData)) {
            targetingData = targetingData.map(el => el.results);
            const finalTargetingData = targetingData.map(el => el?.[0]?.targeting_json ?? {});
            data = data.map((el, index) => { el['targeting_id'] = targetingData?.[index]?.[0]?.['id'] ?? ''; el = finalTargetingData[index] ? { ...el, ...finalTargetingData[index] } : el; return el; });
            return data;
          }
        });
      }
    }
    return data;
  }

  setToasterForUpdate(meta: any, id: number, type: string) {
    let message = (type === 'success' && meta?.['success']) ? meta?.['success'] : meta?.['error'];
    if (type === 'success' && meta?.['createSuccessText'] && meta?.['updateSuccessText']) {
      message = !id ? meta['createSuccessText'] : meta?.['updateSuccessText'];
    }
    if (type === 'error' && meta?.['createFailText'] && meta?.['updateFailText']) {
      message = !id ? meta['createFailText'] : meta?.['updateFailText'];
    }
    type === 'success' ? this.utilService.setToasterHTML('success', message, 'close') : this.utilService.setToasterHTML('warning', message);
  }

  setResponseAfterSubmit(data: any, isSingleCreateUpdateMeta: any, updateId: number, type: string, extraMeta: any) {
    let index = extraMeta.isSingleUpdateIndex;
    let finalRes = { ...data, ...index };
    const formArray = (extraMeta.secondFormGroup.controls[extraMeta.arrayField] as FormArray);
    this.setErrorsForMultiInputFields([finalRes], formArray, extraMeta.tabConfig.meta, this.parentFormGroup, index);
    if (type === 'success') {
      let form = formArray.controls[index] as UntypedFormGroup;
      let id = form.controls['id'].value;
      if (!updateId) {
        let rawData = JSON.parse(sessionStorage.getItem('wizard'));
        id = rawData['lineitems'][index]['id'];
        rawData['lineitems'][index]['id'] = data.id;
        sessionStorage.setItem('wizard', JSON.stringify(rawData));
        form.controls['id'].setValue(data.id);
      }
      let processedData = JSON.parse(sessionStorage.getItem('wizardProcessed'));
      let spliceIndex = processedData['lineitems'].findIndex((li: any) => li.id == id);
      processedData['lineitems'].splice(spliceIndex, 1);
      sessionStorage.setItem('wizardProcessed', JSON.stringify(processedData));
      form.markAsPristine();
      form.markAsUntouched();
    }
    this.setToasterForUpdate(isSingleCreateUpdateMeta, updateId, type);
    this.dataShare.setLoaderState({ loading: false});
  }

  createUpdateSingleForm(finalPayload: any, isSingleCreateUpdateMeta: any, extraMeta: any) {
    if (finalPayload) {
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 50 });
      if (isSingleCreateUpdateMeta?.['sessionStorageKey']) {
        const sessionStorageRes = JSON.parse(sessionStorage.getItem(isSingleCreateUpdateMeta['sessionStorageKey']));
        sessionStorageRes ? finalPayload = { ...finalPayload, ...{ [isSingleCreateUpdateMeta['sessionStorageKey']]: sessionStorageRes } } : '';
      }
      const url = isSingleCreateUpdateMeta.url;
      const updateId = Number.isInteger(finalPayload['id']) ? finalPayload['id'] : null;
      const requestType = updateId ? this.api.patchBaseURL(url, updateId, finalPayload) : this.api.postBaseURL(url, finalPayload);
      if (extraMeta.secondFormGroup.valid && url) {
        requestType.subscribe({
          next: res => {
            this.setResponseAfterSubmit(res, isSingleCreateUpdateMeta, updateId, 'success', extraMeta);
          }, error: (err: any) => {
            this.setResponseAfterSubmit(err.error, isSingleCreateUpdateMeta, updateId, 'error', extraMeta);
          }
        });
      }
    }
  }
}
