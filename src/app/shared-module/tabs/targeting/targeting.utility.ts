import { ApiService } from "src/app/_services/api.service";

export class TargetingUtlity {
    public static addIncludedPresetToFormValues(included: any, formValues) {
        included.forEach(preset => {
            const preset_code = preset.type.code;
            if (!formValues[preset_code]) {
                formValues[preset_code] = new Object();
            }
            if (!formValues[preset_code]['included']) {
                Object.assign(formValues[preset_code], { "included": [] });
            }
            formValues[preset_code]["included"].push({ "id": preset.id, "name": preset.name })
        });
        return formValues;
    }


    public static addExcludedPresetToFormValues(excluded: any, formValues) {
        excluded.forEach(preset => {
            const preset_code = preset.type.code;
            if (!formValues[preset_code]) {
                formValues[preset_code] = new Object();
            }
            if (!formValues[preset_code]['excluded']) {
                Object.assign(formValues[preset_code], { "excluded": [] });
            }
            formValues[preset_code]["excluded"].push({ "id": preset.id, "name": preset.name })
        });
        return formValues;
    }

    public static processDemographicsForDropdown(fields, formValues) {
        fields.forEach(field => {
            const key = field.key;
            if (formValues && formValues[key]) {
                field.value = formValues[key]['included'];
            }
        });
        return fields;
    }

    public static processTrackerAndURL(fields, targetingData) {
        fields.forEach(field => {
            const key = field.key;
            if (field.key === "subBrand" || field.key === "estimatedReach" || field.key === "clickThroughURL") {
                if (field.metaData && field.metaData.key === field.key) {
                    field.value = targetingData[field.metaData.name] ? targetingData[field.metaData.name] : '';
                }
            }
            if (field.key === 'trackerOption') {
                if (field.metaData && field.metaData.trackerOptions) {
                    let value = [];
                    field.metaData.trackerOptions.map(el => {
                        if (targetingData[el.key]) {
                            let options = { 'name': el.name, 'key': el.key, 'value': targetingData[key] };
                            value.push(options);
                        }
                    });
                    field.value = value;
                }
            }
        });
        return fields;
    }

    public static setTime(timeValue) {
        let times: Date = new Date();
        let time = timeValue.split(':');
        times.setHours(parseInt(time[0]));
        times.setMinutes(parseInt(time[1]));
        return times;
    }

    public static processFormArrayData(config, fields, formArrayName, formValues) {
        let processedFields = [];
        let values = formValues[formArrayName];
        if (config.view_name === 'isArrayTargeting' && values) {
            if (formArrayName === 'videoPositionTargeting') {
                if (values && values.targetedPositions) {
                    values.targetedPositions.forEach(element => {
                        if (Object.keys(element).some(key => element[key] !== undefined)) {
                            let tempArr = [];
                            for (let j = 0; j < fields.length; j++) {
                                const field = fields[j];
                                if (field.key in element) {
                                    let a = Object.assign({}, field);
                                    if (field.key === 'podPositions') {
                                        a.value = [];
                                        element[field.key].map(el => {
                                            a.value.push(el);
                                        });
                                    } else {
                                        a.value = element[field.key];
                                        if (field.key === 'midrollIndex') {
                                            a.value = a.value;
                                        }
                                    }
                                    tempArr.push(a);
                                }
                            }
                            processedFields.push(tempArr);
                        }
                    });
                }
            } else {
                for (let i = 0; i < Object.keys(values).length; i++) {
                    const val = values[i];
                    const tempArr = [];
                    for (let j = 0; j < fields.length; j++) {
                        const field = fields[j];
                        if (field.key in val) {
                            let a = Object.assign({}, field);
                            a.value = val[field.key];
                            tempArr.push(a);
                        }
                    }
                    processedFields.push(tempArr);
                }
            }
        } else {
            if (formArrayName == "keyValueTargeting" && Array.isArray(values) && values.length > 0) {
                values.forEach(val => {
                    let section = [];
                    val.forEach(element => {
                        let tempArr = [];
                        for (let j = 0; j < fields.length; j++) {
                            const field = fields[j];
                            if (field.key in element) {
                                let a = Object.assign({}, field);
                                a.value = element[field.key];
                                tempArr.push(a);
                            }
                        }
                        section.push(tempArr);
                    });
                    processedFields.push(section);
                });
            } else if (formArrayName === 'dayPartTargeting' && values) {
                if (values.dayParts && values) {
                    values.dayParts.forEach(element => {
                        if (element.endTime !== 'EXCLUDE') {
                            element.endTime = this.setTime(element.endTime);
                        }
                        if (element.startTime !== 'EXCLUDE') {
                            element.startTime = this.setTime(element.startTime);
                        }
                        let tempArr = [];
                        for (let j = 0; j < fields.length; j++) {
                            const field = fields[j];
                            if (field.key in element) {
                                let a = Object.assign({}, field);
                                a.value = element[field.key];
                                tempArr.push(a);
                            }
                        }
                        processedFields.push(tempArr);
                    });
                }
                if (values.timeZone) {
                    for (let j = 0; j < fields.length; j++) {
                        const field = fields[j];
                        if (field.key === 'timeZone') {
                            let a = Object.assign({}, field);
                            a.value = values.timeZone;
                            processedFields.push([a]);
                        }
                    }
                }
            } else if ((formArrayName === 'ipRules' || formArrayName === 'userAgentRules') && values) {
                for (let i = 0; i < Object.keys(values).length; i++) {
                    const val = values[i];
                    const tempArr = [];
                    for (let j = 0; j < fields.length; j++) {
                        const field = fields[j];
                        if (field.key in val) {
                            let a = Object.assign({}, field);
                            a.value = val[field.key];
                            tempArr.push(a);
                        }
                    }
                    processedFields.push(tempArr);
                }
            }
        }
        return processedFields;
    }

    public static getSubmissionDataForLineItemTargeting(form, allFormConfigurations, formWizard) {
        let includedTargetingPresets = [];
        let excludedTargetingPresets = [];
        let data = {};
        let submissionData = {};
        let localStorageData = {};
        Object.assign(data, form.value);
        Object.keys(allFormConfigurations).forEach(result => {
            if (result === 'trackersAndUrl') {
                allFormConfigurations[result][0].fields.forEach(field => {
                    if (field.key === 'trackerOption') {
                        if (form.value[field.key].length > 0) {
                            field.metaData.trackerOptions.forEach(element => {
                                let tracker = form.value[field.key].filter(el => el.name === element.name);
                                if (tracker[0]) {
                                    if (formWizard) { localStorageData[element.key] = true; }
                                    else { submissionData[element.key] = true; }
                                } else {
                                    if (formWizard) { localStorageData[element.key] = false; }
                                    else { submissionData[element.key] = false; }
                                }
                            });
                        }
                    } else {
                        if (formWizard) { localStorageData[field.key] = form.value[field.key]; }
                        else {
                            submissionData[field.key] = form.value[field.key];
                            if (!form.value[field.key]) {
                                submissionData[field.key] = field.metaData.defaultValue;
                            }
                        }
                    }
                });
            } else {
                allFormConfigurations[result][0].fields.forEach(field => {
                    if (field.metaData && field.metaData.type) {
                        if (field.metaData.type === 'include') {
                            if (data.hasOwnProperty(field.key) && data[field.key]) {
                                data[field.key].forEach(ele => {
                                    if (formWizard) {
                                        let type = { 'code': result, "name": ele.type_name };
                                        includedTargetingPresets.push({ ...ele, isActive: true, ordering_field: 1, show_in_ui: true, type: type });
                                    } else {
                                        includedTargetingPresets.push(ele['id']);
                                    }
                                });
                            }
                        } else if (field.metaData.type === 'exclude') {
                            if (data.hasOwnProperty(field.key) && data[field.key]) {
                                data[field.key].forEach(ele => {
                                    if (formWizard) {
                                        let type = { 'code': result, "name": ele.type_name };
                                        excludedTargetingPresets.push({ ...ele, isActive: true, ordering_field: 1, show_in_ui: true, type: type });
                                    } else {
                                        excludedTargetingPresets.push(ele['id']);
                                    }
                                });
                            }
                        } else if (field.metaData.type === 'allInclude') {
                            if (data.hasOwnProperty(field.key) && data[field.key]) {
                                data[field.key].forEach(ele => {
                                    if (formWizard) {
                                        let type = { 'code': field.key, "name": ele.type_name };
                                        includedTargetingPresets.push({ ...ele, isActive: true, ordering_field: 1, show_in_ui: true, type: type });
                                    } else {
                                        includedTargetingPresets.push(ele['id']);
                                    }
                                });
                            };
                        }
                    } else {
                        allFormConfigurations[result][0].fields.forEach(field => {
                            if (data.hasOwnProperty(field.key)) {
                                if (formWizard) {
                                    if (!localStorageData[result]) {
                                        localStorageData[result] = {};
                                    }
                                    localStorageData[result][field.key] = data[field.key];
                                } else {
                                    submissionData[field.key] = data[field.key];
                                }
                            }
                        });
                    }
                });
            }
        });

        // frequency caps
        let t = [];
        if (data.hasOwnProperty('frequencytable') && data['frequencytable']) {
            data['frequencytable'].forEach(ele => {
                if (formWizard) {
                    if (ele['timeUnit'] && ele.impressions) {
                        t.push(ele)
                    }
                } else {
                    if (ele['timeUnit'] && ele.impressions) {
                        const d = {
                            'timeUnit': ele['timeUnit']['id'],
                            'impressions': ele.impressions
                        };
                        t.push(d)
                    }
                }
            });
        }
        if (formWizard) {
            localStorageData['includedTargetingPresets'] = includedTargetingPresets;
            localStorageData['excludedTargetingPresets'] = excludedTargetingPresets;
            localStorageData['lineItemFrequencyCaps'] = t;
        } else {
            submissionData['includedTargetingPresets'] = includedTargetingPresets;
            submissionData['excludedTargetingPresets'] = excludedTargetingPresets;
            submissionData['lineItemFrequencyCaps'] = t;
        }

        if (formWizard) {
            // Get the initial object, append new values, and set it back to local storage.
            let currentVal = JSON.parse(localStorage.getItem('lineItem'));
            let newVal = { ...currentVal, ...localStorageData }
            localStorage.setItem('lineItem', JSON.stringify(newVal));

        }
        if (!formWizard) {
            return submissionData;
        }
    }

    public static setDayPartForSubmission(value, dayPartValue, wizard = false) {
        let time;
        let days = [];
        if (value.days.length >= 1) {
            if (!wizard) {
                days = value.days.join(',');
            } else {
                days = value.days;
            }
            if (value.startTime === 'EXCLUDE' && value.endTime === 'EXCLUDE') {
                time = { 'startTime': value.startTime, 'endTime': value.endTime };
            } else {
                if (value.startTime.getTime() !== value.endTime.getTime()) {
                    time = this.getHoursAndMInutes(value);
                }
            }
        }
        if (days.length > 0 && time && time.startTime && time.endTime) {
            let obj = { 'days': days, 'startTime': time.startTime, 'endTime': time.endTime };
            if (Object.values(obj).length >= 1 && obj.days && obj.startTime && obj.endTime) {
                dayPartValue.dayParts.push(obj);
            }
        }
        return dayPartValue;
    }

    public static getHoursAndMInutes(value) {
        const startTimeHours = value.startTime.getHours() < 10 ? '0'.concat((value.startTime.getHours()).toString()) : (value.startTime.getHours()).toString();
        const startTimeMin = value.startTime.getMinutes() < 10 ? '0'.concat((value.startTime.getMinutes()).toString()) : (value.startTime.getMinutes()).toString();
        const endTimeHours = value.endTime.getHours() < 10 ? '0'.concat((value.endTime.getHours()).toString()) : (value.endTime.getHours()).toString();
        const endTimeMin = value.endTime.getMinutes() < 10 ? '0'.concat((value.endTime.getMinutes()).toString()) : (value.endTime.getMinutes()).toString();
        const startTime = startTimeHours.concat(':' + startTimeMin);
        const endTime = endTimeHours.concat(':' + endTimeMin);
        return { 'startTime': startTime, 'endTime': endTime };
    }

    public static setKeyValueForSubmission(data, sectionKeyValue, wizard = false) {
        let keyValPair = { 'key': '', 'operator': '', 'values': [] };
        if (data.key && data.values) {
            if (wizard) {
                keyValPair.key = data.key;
            } else {
                keyValPair.key = data.key.id;
            }
            keyValPair.operator = data.operator;
            if (data.values && data.values != '') {
                data.values.filter(el => {
                    if (wizard) {
                        keyValPair['values'].push(el);
                    } else {
                        keyValPair['values'].push(el.id);
                    }
                });
            }
            if (!Object.values(keyValPair).includes(undefined)) {
                sectionKeyValue.push(keyValPair);
            }
        }
        return sectionKeyValue;
    }

    public static appendToTargetingStructure(submissionData, form__name, rules, targeting_structure) {
        if (submissionData['targetingJSON']['custom_parameter_targeting'].find(item => item.parameterName === form__name)) {
            let idx = submissionData['targetingJSON']['custom_parameter_targeting'].findIndex(item => item.parameterName === form__name);
            if (rules.length > 0) {
                submissionData['targetingJSON']['custom_parameter_targeting'][idx]['rules'] = [submissionData['targetingJSON']['custom_parameter_targeting'][idx]['rules'], ...rules];
            }
        } else {
            targeting_structure['rules'] = rules;
            submissionData['targetingJSON']['custom_parameter_targeting'].push(targeting_structure);
        }
    }

    public static getCustomParameterRules(key, values, form__name, submissionData, formValues) {
        let targeting_structure = {
            'parameterName': form__name,
            'ignoreParent': formValues[`ignoreParent_${form__name}`] ? true : false,
        };
        let rules = [];
        if (key.includes('include') && values.length > 0) {
            for (let val of values) {
                let obj = {
                    "value": val['value'] ? val['value'] : val['name'],
                    "ruleType": "AT_LEAST_ONE_OF"
                }
                rules.push(obj);
            }
            this.appendToTargetingStructure(submissionData, form__name, rules, targeting_structure);
        } else if (key.includes('exclude') && values.length > 0) {
            for (let val of values) {
                let obj = {
                    "value": val['value'] ? val['value'] : val['name'],
                    "ruleType": "NONE_OF"
                }
                rules.push(obj);
            }
            this.appendToTargetingStructure(submissionData, form__name, rules, targeting_structure);
        }
    }

    public static getSubmissionDataForCampaignTargeting(activePresetType, allFormConfigurations, currentForm) {
        let submissionData = {};
        submissionData['targetingJSON'] = {
            'vpPriority': null,
            'vpFrontLoad': null,
            'vpOverrideGlobalContentTargeting': false,
            'vpOverrideGlobalTagTargeting': false,
            'vpOverrideGlobalGeoTargeting': false,
            'vpOverrideGlobalFrequencyTargeting': false,
            'vpOverrideGlobalTimeTargeting': false
        };
        activePresetType.forEach(preset => {
            if (allFormConfigurations[preset.form__name] && allFormConfigurations[preset.form__name][0].form[0].name === preset.form__name) {
                if (!allFormConfigurations[preset.form__name][0].isArray) {
                    submissionData['targetingJSON'][preset.form__name] = {};
                    allFormConfigurations[preset.form__name][0].fields.forEach(form => {
                        const key = form.key;
                        if (currentForm.value[key]) {
                            if (key !== 'vpOverrideOptions') {
                                submissionData['targetingJSON'][key] = currentForm.value[key];
                            } else if (key === 'vpOverrideOptions') {
                                currentForm.value[key].forEach(el =>  {
                                    submissionData['targetingJSON'][el] = true;    
                                })
                            }   
                        }
                    });
                }
            }
        });

        return submissionData;
    }

    public static getSubmissionDataForGoalTargeting(targetingId, activePresetType, allFormConfigurations, currentForm, currentFormValues,
        keyValuesTargeting, dayPartTargetingValues, timeZoneValue, formWizard = false, service: ApiService = null) {
        let dayOfWeekMapping;
        if (service) {
            service.getWeekDays().subscribe(result => {
                dayOfWeekMapping = result;
            });
        }
        let submissionData = {};
        if (targetingId) {
            submissionData['campaign_ad_target_id'] = targetingId;
        }
        submissionData['targetingJSON'] = { 'custom_parameter_targeting': [] };
        activePresetType.forEach(preset => {
            if (allFormConfigurations[preset.form__name] && typeof(allFormConfigurations[preset.form__name][0] === 'object') && allFormConfigurations[preset.form__name][0].form[0].name === preset.form__name) {
                if (!allFormConfigurations[preset.form__name][0].isArray) {
                    submissionData['targetingJSON'][preset.form__name] = {};
                    allFormConfigurations[preset.form__name][0].fields.forEach(form => {
                        const key = form.key;
                        let values = [];
                        if (key === 'allowedCities' || key === 'deniedCities' || key === 'allowedRegions' || key === 'deniedRegions') {
                            if (currentForm.value[key]) {
                                currentForm.value[key].filter(val => {
                                    if (formWizard) {
                                        values.push(val);
                                    } else {
                                        if (val.hasOwnProperty('location')) {
                                            values.push(val['location']);
                                        }
                                    }
                                });
                            }
                        } else {
                            if (currentForm.value[key]) {
                                if (preset.meta && preset.meta['custom_parameter_targeting']) {
                                    this.getCustomParameterRules(key, currentForm.value[key], preset.form__name, submissionData, currentForm.value);
                                } else {
                                    currentForm.value[key].filter(val => {
                                        if (formWizard) {
                                            values.push(val);
                                        } else {
                                            if (val.hasOwnProperty('id')) {
                                                values.push(val['id']);
                                            }
                                        }
                                    });
                                    submissionData['targetingJSON'][preset.form__name][key] = values;
                                }
                            }
                        }
                    });
                } else {
                    submissionData['targetingJSON'][preset.form__name] = {};
                    if (preset.form__name === 'keyValueTargeting') {
                        let keyValueArr = [];
                        if (keyValuesTargeting) {
                            keyValuesTargeting.forEach(element => {
                                let sectionKeyValue = [];
                                element.data.forEach(data => {
                                    sectionKeyValue = this.setKeyValueForSubmission(data.value, sectionKeyValue, formWizard);
                                });
                                if (sectionKeyValue.length > 0) {
                                    keyValueArr.push(sectionKeyValue);
                                }
                            });
                        } else {
                            if (currentFormValues["keyValueTargeting"] && Array.isArray(currentFormValues["keyValueTargeting"])) {
                                currentFormValues["keyValueTargeting"].forEach(element => {
                                    let sectionKeyValue = [];
                                    element.forEach(data => {
                                        sectionKeyValue = this.setKeyValueForSubmission(data, sectionKeyValue, formWizard);
                                    });
                                    if (sectionKeyValue.length > 0) {
                                        keyValueArr.push(sectionKeyValue);
                                    }
                                });
                            }
                        }
                        submissionData['targetingJSON'][preset.form__name] = keyValueArr;
                    } else if (preset.form__name === 'videoPositionTargeting') {
                        let targetedPositions = [];
                        const formValues = currentForm.controls[allFormConfigurations[preset.form__name][0].form[0].name] ? currentForm.controls[allFormConfigurations[preset.form__name][0].form[0].name].value : '';
                        if (Object.keys(formValues).some(key => formValues[key] !== undefined)) {
                            if (formWizard) {
                                targetedPositions = formValues;
                            } else {
                                formValues.forEach(value => {
                                    let videoPosition = { 'positionType': '', 'podPositions': [] };
                                    if (!Object.values(value).includes('')) {
                                        if (value.podPositions && value.midrollIndex) {
                                            videoPosition['midrollIndex'] = parseInt(value.midrollIndex);
                                            videoPosition.positionType = value.positionType.id;
                                            if (value.podPositions) {
                                                value.podPositions.filter(el => {
                                                    videoPosition['podPositions'].push(el.id);
                                                });
                                            }
                                        }
                                        targetedPositions.push(videoPosition);
                                    }
                                });
                            }
                        }
                        submissionData['targetingJSON'][preset.form__name]['targetedPositions'] = targetedPositions;
                    } else if (preset.form__name === 'dayPartTargeting') {
                        let dayPartValue = { 'timeZone': '', 'dayParts': [] };
                        if (timeZoneValue) {
                            dayPartValue.timeZone = timeZoneValue;
                            if (dayPartTargetingValues) {
                                if (formWizard) {
                                    dayPartTargetingValues.forEach(value => {
                                        let days = [];
                                        value.days.forEach(day => {
                                            days.push(dayOfWeekMapping.find(el => el.name == day));
                                        });
                                        value.days = days;
                                        dayPartValue = this.setDayPartForSubmission(value, dayPartValue, formWizard);
                                    });
                                } else {
                                    dayPartTargetingValues.forEach(value => {
                                        this.checkIfArrayOfObject(value);
                                        dayPartValue = this.setDayPartForSubmission(value, dayPartValue, formWizard);
                                    });
                                }
                            } else {
                                if (currentFormValues['dayPartTargeting']) {
                                    currentFormValues['dayPartTargeting'].dayParts.forEach(value => {
                                        if (!formWizard) {
                                            value.days = value.days.map(el => { return el.name });
                                        }
                                        dayPartValue = this.setDayPartForSubmission(value, dayPartValue, formWizard);
                                    });
                                }
                            }
                        } else {
                            if (currentFormValues['dayPartTargeting'] && currentFormValues['dayPartTargeting']['dayParts'] && currentFormValues['dayPartTargeting']['dayParts'].length > 0) {
                                currentFormValues['dayPartTargeting'].dayParts.forEach(value => {
                                    this.checkIfArrayOfObject(value);
                                    dayPartValue = this.setDayPartForSubmission(value, dayPartValue, formWizard);
                                    currentFormValues['dayPartTargeting']['timeZone'];
                                });
                            }
                        }
                        submissionData['targetingJSON'][preset.form__name] = dayPartValue;
                    } else if (preset.meta && preset.meta['parentKey']) {
                        const formValues = currentForm.controls[allFormConfigurations[preset.form__name][0].form[0].name] ? currentForm.controls[allFormConfigurations[preset.form__name][0].form[0].name].value : '';
                        let valueArr = [];
                        if (formValues && Array.isArray(formValues)) {
                            formValues.forEach(value => {
                                if (!Object.values(value).includes('') && Object.keys(value).some(key => value[key] !== undefined)) {
                                    if (value['access'] && value['access'].hasOwnProperty('id')) {
                                        value['access'] = value['access']['name'];
                                    }
                                    valueArr.push(value);
                                }
                            });
                        }
                        submissionData['targetingJSON'][preset.meta['parentKey']] = {};
                        submissionData['targetingJSON'][preset.meta['parentKey']][preset.form__name] = valueArr;
                    } else {
                        const formValues = currentForm.controls[allFormConfigurations[preset.form__name][0].form[0].name] ? currentForm.controls[allFormConfigurations[preset.form__name][0].form[0].name].value : '';
                        let valueArr = [];
                        if (formValues && Array.isArray(formValues)) {
                            formValues.forEach(value => {
                                if (!Object.values(value).includes('') && Object.keys(value).some(key => value[key] !== undefined)) {
                                    if (!formWizard && value['timeUnit'] && value['timeUnit'].hasOwnProperty('id')) {
                                        value['timeUnit'] = value['timeUnit'].id;
                                    }
                                    valueArr.push(value);
                                }
                            });
                        }
                        submissionData['targetingJSON'][preset.form__name] = valueArr;
                    }
                }
            }
        });

        return submissionData;
    }

    setData(currentForm, key, param, formWizard, values) {
        if (currentForm.value[key]) {
            currentForm.value[key].filter(val => {
                if (formWizard) {
                    values.push(val);
                } else {
                    if (val.hasOwnProperty(param)) {
                        values.push(val[param]);
                    }
                }
            });
        }
    }

    public static checkIfArrayOfObject(value) {
        let isArray = value.days.some(el => typeof (el) === 'object');
        if (isArray) {
            value.days = value.days.map(el => { return el.name });
        }
        return value;
    }
}