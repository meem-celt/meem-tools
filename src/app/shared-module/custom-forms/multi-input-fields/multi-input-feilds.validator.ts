import { ValidatorFn, FormArray, ValidationErrors } from "@angular/forms";

export class MultiInputFormValidator {
    static setCustomValidatorsForMultiInputForm(form, formGroup) {
        form.setValidators(this.setValidatorForAdTrackers(formGroup));
    }

    static checkForMaxValues(formGroup, controls) {
        let customError = false;
        if (formGroup?.[0]?.meta?.['checkForMaxValues']) {
            let meta = formGroup[0].meta['checkForMaxValues'];
            Object.keys(meta['mappedValueCount']).some(el => {
                if (controls.value.filter(m => m?.[meta['lookUpKey']]?.name === el).length > meta['mappedValueCount'][el]) {
                    customError = true;
                    controls.setErrors({ 'customError': el + ' should be less than ' + meta['mappedValueCount'][el] });
                    controls['customError'] = el + ' should be less than ' + meta['mappedValueCount'][el];
                }
            });
        }
        return customError ? true : false;
    }

    static getDuplicateElements(values, withKeys?: string) {
        var arr = [];
        return values.reduce(function (output, current) {
            if (current && current.url) {
                if (arr.findIndex(el => JSON.stringify(el) === JSON.stringify(current)) > -1) {
                    output.push(current);
                } else {
                    arr.push(current);
                }
            } else if (withKeys && current && current?.[withKeys]) {
                if (arr.findIndex(el => el?.[withKeys] === current[withKeys]) > -1) {
                    output.push(current);
                } else {
                    arr.push(current);
                }
            }
            return output
        }, []);
    }

    static validatorToCheckDuplicateValues(formGroup, controls) {
        let customError;
        let formIndices = [];
        if (formGroup[0].meta['checkIfDuplicateValues']) {
            if (this.getDuplicateElements(controls.value).length > 0) {
                customError = true;
                controls.setErrors({ 'customError': formGroup[0].meta['checkIfDuplicateValues']?.customError });
                controls['customError'] = formGroup[0].meta['checkIfDuplicateValues']?.customError;
            }
        } else if (formGroup[0].meta['checkIfDuplicateValuesInFormArray']) {
            //movde the key(external_campaign_ids) to config ------>>><<<<<><<><><!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
            const duplicateItem = this.getDuplicateElements(controls.value,'external_campaign_ids' );
            if (duplicateItem.length > 0) {

                // logic for fecthing formControls with err
                formIndices =  controls.value.reduce((indices, currentObj, index) => {
                    if (currentObj.external_campaign_ids === duplicateItem[0].external_campaign_ids) {
                      indices.push(index);
                    }
                    return indices;
                  }, []);
                // end of index logic (can be moved to a separate func)
                if(formIndices.length){
                    formIndices.forEach((index: number)=> {
                        customError = true;
                        controls?.controls[index]?.controls?.external_campaign_ids.setErrors({ 'customError': formGroup[0].meta['checkIfDuplicateValuesInFormArray']?.customError });
                        controls.controls[index].controls.external_campaign_ids['customError'] = formGroup[0].meta['checkIfDuplicateValuesInFormArray']?.customError;
                    })
                }
                
             
            }
        }
        return customError ? true : false;
    }

    static getData(formGroup, controls, type) {
        let maxValueError = type === 'checkForMaxValues' ? this.checkForMaxValues(formGroup, controls) : this.validatorToCheckDuplicateValues(formGroup, controls);
        if (!maxValueError) {
            let duplicateValuesError = type === 'checkForMaxValues' ? this.validatorToCheckDuplicateValues(formGroup, controls) : this.checkForMaxValues(formGroup, controls);
            if (!duplicateValuesError) {
                controls.setErrors(null);
                controls['customError'] = '';
            }
        }
    }

    static setValidatorForAdTrackers(formGroup): ValidatorFn {
        return (controls: FormArray): ValidationErrors => {
            if (Array.isArray(controls?.value) && formGroup?.[0]?.meta?.['checkForMaxValues']) {
                if (controls['customError']) {
                    controls['customError']?.includes('should be less than') ? this.getData(formGroup, controls, 'checkForMaxValues') : this.getData(formGroup, controls, 'checkForDuplicateValues');
                } else {
                    if (!this.checkForMaxValues(formGroup, controls)) {
                        this.validatorToCheckDuplicateValues(formGroup, controls)
                    }
                }
                return null;
            } else if(formGroup?.[0]?.meta?.['checkIfDuplicateValuesInFormArray']){
                this.validatorToCheckDuplicateValues(formGroup, controls)
            }
        };
    }

} 
