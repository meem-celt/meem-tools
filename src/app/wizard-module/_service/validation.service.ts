import { UntypedFormGroup } from "@angular/forms";
import { FieldControlService } from "src/app/shared-module/custom-forms/_service/field-control.service";
import { ApiService } from "src/app/_services/api.service";
import { DataShareService } from "src/app/_services/dataShare.service";

export class BulkWizardValidationService {
    adServerList: [];
    formGroupConfigAdServer: any = {};
    leadType: string;
    count = 0;
    formGroupConfigLabels: any = {};

    constructor(private fieldCS: FieldControlService,
        private api: ApiService,
        private dataShare: DataShareService) {
            this._leadType();
            this.setAdserversList();
    }

    _leadType() {
        const data = JSON.parse(sessionStorage.getItem("wizard"));
        if (data && data.hasOwnProperty('leadType') && data['leadType'].hasOwnProperty('name')) {
            this.leadType = data['leadType']['name'];
        }
    }

    setAdserversList() {
        this.api.getBaseURL('core/adServer/?fields=id,name&isActive=true&noPagination=true&').subscribe(result => {
            this.adServerList = result;
            this.setFormGroupConfig(this.leadType);
        });
    }

    getFormName(leadType, adserver) {
        if (this.adServerList.length > 0 && leadType && adserver) {
            return "bulkUploadPerGoalBasicDetail".concat("_", this.adServerList.find(el => el['id'] === adserver['id'])['name'], "_", leadType);
        }
    }

    setFormGroupConfig(leadType) {
        if (this.adServerList) {
            this.adServerList.forEach(adServer => {
                this.api.getFormGroupConfiguration(this.getFormName(leadType, adServer)).subscribe(async result => {
                    if (result && Array.isArray(result.results) && result.results.length > 0) {
                        Object.assign(this.formGroupConfigAdServer, { [adServer['name']]: result });
                        sessionStorage.setItem('formGroupConfigAdServer', JSON.stringify(this.formGroupConfigAdServer));
                        if (result?.['results']?.[0]?.['fields']) {
                            this.formGroupConfigLabels[adServer['name']] = [...result['results'][0]['fields']];
                            sessionStorage.setItem('formGroupConfigLabels', JSON.stringify(this.formGroupConfigLabels));
                        }
                    }
                    this.count += 1;
                    if (this.adServerList.length === this.count) {
                        setTimeout(() => {
                            this.dataShare.setBulkUploadValidationReady(true);
                        }, 500);
                    }
                })
            });
        } else {
            setTimeout(() => {
                this.setFormGroupConfig(leadType);
            }, 200);
        }
    }

    async formValidataion(value, processed, extraFields = {}, newItem = true) {
        if (value && value.hasOwnProperty('server') && value['server']) {
            let current_adserver;
            if (Number.isInteger(value['server'])) {
                current_adserver = this.adServerList.filter(el => el['id'] === value['server']);
            } else {
                current_adserver = this.adServerList.filter(el => el['name'] === value['server']['name']);
            }
            if (current_adserver.length > 0) {
                if (value.hasOwnProperty('customFields')) {
                    Object.assign(value, value['customFields']);
                    delete value['customFields'];
                }
                if (value.hasOwnProperty('extra_data')) {
                    Object.assign(value, value['extra_data']);
                    delete value['extra_data'];
                }
                current_adserver = current_adserver[0];
                let formGroupConfigAdServer = JSON.parse(sessionStorage.getItem('formGroupConfigAdServer'));
                let finalFields = await this.fieldCS.getDynamicField(formGroupConfigAdServer[current_adserver['name']]['results'][0]['fields'], this.api, value);
                finalFields = [...formGroupConfigAdServer[current_adserver['name']]['results'][0]['fields'], ...finalFields];
                let fields = this.fieldCS.toFormFieldObjects(finalFields);
                if (!this.formGroupConfigLabels[current_adserver['name']]) {
                    this.formGroupConfigLabels[current_adserver['name']] = [];
                }
                this.formGroupConfigLabels[current_adserver['name']] = [...this.formGroupConfigLabels[current_adserver['name']], ...finalFields.filter(field => !this.formGroupConfigLabels[current_adserver['name']].find(el => el.key == field.key))];
                sessionStorage.setItem('formGroupConfigLabels', JSON.stringify(this.formGroupConfigLabels));
                fields = this.fieldCS.populateValuesToFormFields(fields, value);
                let formGroup: UntypedFormGroup = this.fieldCS.toFormGroup(fields);
                this.fieldCS.setValueToFormControl(formGroup, fields, value);

                let updatedtargetingJSON = Object.assign({}, value['targetingJSON']);
                if (processed) {
                    if (updatedtargetingJSON.hasOwnProperty('processed')) {
                        updatedtargetingJSON = updatedtargetingJSON['processed'];
                    }
                } else {
                    if (updatedtargetingJSON.hasOwnProperty('raw')) {
                        updatedtargetingJSON = updatedtargetingJSON['raw'];
                    }
                }
                const finalValue = processed ? this.fieldCS.toValues(fields, formGroup.getRawValue()) : this.fieldCS.toValuesExceptional(fields, formGroup.getRawValue());
                let formValid = { 'formValidationStatus': [] }
                formValid.formValidationStatus.push(formGroup.valid);
                formValid.formValidationStatus.push(newItem);
                this.dataShare.setFormPaneStatus(formValid.formValidationStatus);
                return Object.assign(finalValue, formValid,
                    {
                        'targetingJSON': updatedtargetingJSON, 'id': value['id'], 'name': value['name'],
                        'server': processed ? current_adserver['id'] : value['server'], 'lineItem': value['lineItem']
                    }, processed ? this.getProcessedData(extraFields) : extraFields);
            }
        }
    }

    validateTargeting(forms, data) {
        let validStatus = true;
        if (forms.length > 0 && data?.targetingJSON) {
            forms.forEach(form => {
                let exists = false;
                let processed = data?.targetingJSON?.processed ? data.targetingJSON.processed : data.targetingJSON;
                form.fields.forEach(field => {
                    Object.values(processed).forEach(target => {
                        if (target.hasOwnProperty(field.key)) {
                            exists = true;
                        }
                    })
                });
                if (!exists) {
                    validStatus = false;
                }
            })
        } else if (forms.length == 0) {
            validStatus = true;
        }
        return validStatus;
    }

    getProcessedData(data) {
        Object.keys(data).forEach(key => {
          if (data[key] && data[key].hasOwnProperty("id") && data[key].hasOwnProperty("name")) {
            data[key] = data[key]['id'];
          } else if (data[key] && Array.isArray(data[key]) && data[key].length > 0 && data[key][0].hasOwnProperty("id")) {
            data[key] = data[key].map(el => el.id);
          }
        })
        return data;
    }

    replaceLabels(value: any, errors: any) {
        if (value['server']) {
            if (errors?.non_field_errors) {
                errors.non_field_errors = errors.non_field_errors.filter(el => typeof el == 'object');
                errors = Object.assign(errors, ...errors.non_field_errors);
                delete errors.non_field_errors;
            }
            Object.keys(errors).forEach(errorField => {
                if (Array.isArray(errors[errorField])) {
                    if (errors[errorField].length) {
                        errors[errorField] = errors[errorField][0];
                    } else {
                        delete errors[errorField];
                    }
                }
              if (typeof errors[errorField] != 'string') {
                delete errors[errorField];
              }
            });
            let formGroupConfigLabels = JSON.parse(sessionStorage.getItem('formGroupConfigLabels'));
            Object.keys(errors).forEach(errorField => {
                let labelField = formGroupConfigLabels[value['server']['name']].find((field: any) => field.key == errorField && field.label);
                if (labelField) {
                    errors[labelField.label] = errors[errorField];
                  delete errors[errorField];
                }
            });
        }

        return errors;
    }
}
