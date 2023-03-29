import { ValidatorFn, FormArray, ValidationErrors, FormGroup } from "@angular/forms";

export class NotificationValidator {
    static setCustomValidatorForDND(dndForm) {
        if (dndForm?.['controls']?.['value']) {
            const form = dndForm['controls']['value']['controls'];
            dndForm['controls']['value']['valueChanges']
                .subscribe(value => {
                    dndForm['controls']['value'].setValidators(this.customValidatorForDNDFormArr());
                    if (form && Array.isArray(form) && form.length > 0) {
                        form.forEach(control => {
                            control.setValidators(this.customValidatorForDNDForm());
                        });
                    }
                });
            form.forEach(control => {
                control.updateValueAndValidity();
            });
            dndForm['controls']['value'].updateValueAndValidity();
        }
    }

    static customValidatorForDNDFormArr(): ValidatorFn {
        return (controls: FormArray): ValidationErrors => {
            let value = controls.value.filter(el => { delete el['day']; delete el['is_active']; return el });
            const invalidArr = value.filter(el => (Object.values(el)).includes("")).length;
            let formControl = controls.controls[0];
            if (invalidArr === 7) {
                formControl.setErrors({ 'customError': 'Atleast one time slot is mandatory to setup custom DND' });
                controls['customError'] = 'Atleast one time slot is mandatory to setup custom DND';
            } else {
                if (controls['customError']) {
                    formControl.setErrors(null);
                    controls['customError'] = '';
                }
                return null;
            }
        };
    }

    static checkForValueInControls(firstControl, secondControl) {
        if (firstControl?.value && !secondControl.value) {
            this.setControlAsMandatory(secondControl);
            firstControl['setErrors'](null);
        }
    }

    static setControlAsMandatory(control) {
        control['setErrors']({ 'required': true });
        control.markAsUntouched();
    }

    static customValidatorForDNDForm(): ValidatorFn {
        return (controls: FormGroup): ValidationErrors => {
            const startTimeControl = controls.controls['startTime'];
            const endTimeControl = controls.controls['endTime'];
            const isActiveControl = controls.controls['is_active'];
            this.checkForValueInControls(startTimeControl, endTimeControl);
            this.checkForValueInControls(endTimeControl, startTimeControl);
            if ((!startTimeControl?.value || !endTimeControl?.value) && isActiveControl?.value) {
                if (!startTimeControl?.value) {
                    this.setControlAsMandatory(startTimeControl);
                }
                if (!endTimeControl?.value) {
                    this.setControlAsMandatory(endTimeControl);
                }
            } else if(!startTimeControl?.value && !endTimeControl?.value && !isActiveControl?.value) {
                startTimeControl['setErrors'](null);
                endTimeControl['setErrors'](null);
            } else {
                return null;
            }
        };
    }
}
