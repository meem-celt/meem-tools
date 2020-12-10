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
            if (field.key === "subBrand" || field.key === "estimatedReach" || field.key === "landingPageURL") {
                if (field.metaData && field.metaData.key === field.key) {
                    field.value = targetingData[field.metaData.name] ? targetingData[field.metaData.name] : '';
                }
            }
            if (field.key === 'trackerOption') {
                if (field.metaData && field.metaData.trackerOptions) {
                    let value = [];
                    field.metaData.trackerOptions.map(el => {
                        if (targetingData[key]) {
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

    public static processFormArrayData(fields, formArrayName, formValues) {
        let processedFields = [];
        let values = formValues[formArrayName];
        if (formArrayName == "frequencytable" && values) {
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
        } else if (formArrayName == "frequencyCapping" && values) {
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
        } else if (formArrayName == "keyValueTargeting" && values) {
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
        } else if (formArrayName === 'videoPositionTargeting' && values) {
            if (values.targetedPositions && values) {
                values.targetedPositions.forEach(element => {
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
                                    a.value = a.value.toString();
                                }
                            }
                            tempArr.push(a);
                        }
                    }
                    processedFields.push(tempArr);
                });
            }
        }
        return processedFields;
    }

    public static getSubmissionDataForLineItemTargeting(form) {
        let submissionData = {};
        let data = {};
        Object.assign(data, form.value);
        // included
        let t = [];
        if (data.hasOwnProperty('gender') && data['gender']) {
            data['gender'].forEach(ele => {
                t.push(ele['id']);
            });
        }
        if (data.hasOwnProperty('age') && data['age']) {
            data['age'].forEach(ele => {
                t.push(ele['id']);
            });
        }

        if (data.hasOwnProperty('geo_include') && data['geo_include']) {
            data['geo_include'].forEach(ele => {
                t.push(ele['id']);
            });
        }

        if (data.hasOwnProperty('content_title_include') && data['content_title_include']) {
            data['content_title_include'].forEach(ele => {
                t.push(ele['id']);
            });
        }

        if (data.hasOwnProperty('content_language_include') && data['content_language_include']) {
            data['content_language_include'].forEach(ele => {
                t.push(ele['id']);
            });
        }
        if (data.hasOwnProperty('sbu_include') && data['sbu_include']) {
            data['sbu_include'].forEach(ele => {
                t.push(ele['id']);
            });
        }

        submissionData['includedTargetingPresets'] = t;

        // excluded
        t = [];
        if (data.hasOwnProperty('geo_exclude') && data['geo_exclude']) {
            data['geo_exclude'].forEach(ele => {
                t.push(ele['id']);
            });
        }
        if (data.hasOwnProperty('content_title_exclude') && data['content_title_exclude']) {
            data['content_title_exclude'].forEach(ele => {
                t.push(ele['id']);
            });
        }
        if (data.hasOwnProperty('content_language_exclude') && data['content_language_exclude']) {
            data['content_language_exclude'].forEach(ele => {
                t.push(ele['id']);
            });
        }
        if (data.hasOwnProperty('sbu_exclude') && data['sbu_exclude']) {
            data['sbu_exclude'].forEach(ele => {
                t.push(ele['id']);
            });
        }
        submissionData['excludedTargetingPresets'] = t;

        // frequency caps
        t = [];
        if (data.hasOwnProperty('frequencytable') && data['frequencytable']) {
            data['frequencytable'].forEach(ele => {
                const d = {
                    'timeUnit': ele['timeUnit']['id'],
                    'impressions': ele.impressions
                };
                t.push(d)
            });
        }
        submissionData['lineItemFrequencyCaps'] = t;
        return submissionData;
    }

    public static setDayPartForSubmission(value, dayPartValue) {
        let time;
        let days = [];
        if (value.days.length >= 1) {
            days = value.days.join(',');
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

    public static setKeyValueForSubmission(data, sectionKeyValue) {
        let keyValPair = { 'key': '', 'operator': '', 'values': [] };
        if (data.key && data.values) {
            keyValPair.key = data.key.id;
            keyValPair.operator = data.operator;
            if (data.values && data.values != '') {
                data.values.filter(el => {
                    keyValPair['values'].push(el.id);
                });
            }
            if (!Object.values(keyValPair).includes(undefined)) {
                sectionKeyValue.push(keyValPair);
            }
        }
        return sectionKeyValue;
    }

    public static getSubmissionDataForGoalTargeting(targetingId, activePresetType, allFormConfigurations, currentForm, currentFormValues,
        keyValuesTargeting, dayPartTargetingValues, timeZoneValue) {
        let submissionData = {};
        submissionData['campaign_ad_target_id'] = targetingId;
        submissionData['targetingJSON'] = {};
        activePresetType.forEach(preset => {
            if (allFormConfigurations[preset.form__name] && allFormConfigurations[preset.form__name][0].form.name === preset.form__name) {
                if (!allFormConfigurations[preset.form__name][0].isArray) {
                    submissionData['targetingJSON'][preset.form__name] = {};
                    allFormConfigurations[preset.form__name][0].fields.forEach(form => {
                        const key = form.key;
                        let values = [];
                        if (currentForm.value[key]) {
                            currentForm.value[key].filter(val => {
                                if (val.hasOwnProperty('id')) {
                                    values.push(val['id']);
                                }
                            });
                        }
                        submissionData['targetingJSON'][preset.form__name][key] = values;
                    });
                } else {
                    submissionData['targetingJSON'][preset.form__name] = {};
                    if (preset.form__name === 'keyValueTargeting') {
                        let keyValueArr = [];
                        if (keyValuesTargeting) {
                            keyValuesTargeting.forEach(element => {
                                let sectionKeyValue = [];
                                element.data.forEach(data => {
                                    sectionKeyValue = this.setKeyValueForSubmission(data.value, sectionKeyValue);
                                });
                                if (sectionKeyValue.length > 0) {
                                    keyValueArr.push(sectionKeyValue);
                                }
                            });
                        } else {
                            if (currentFormValues["keyValueTargeting"]) {
                                currentFormValues["keyValueTargeting"].forEach(element => {
                                    let sectionKeyValue = [];
                                    element.forEach(data => {
                                        sectionKeyValue = this.setKeyValueForSubmission(data, sectionKeyValue);
                                    });
                                    if (sectionKeyValue.length > 0) {
                                        keyValueArr.push(sectionKeyValue);
                                    }
                                });
                            }
                        }
                        submissionData['targetingJSON'][preset.form__name] = keyValueArr;
                    }
                    else if (preset.form__name === 'videoPositionTargeting') {
                        let targetedPositions = [];
                        const formValues = currentForm.controls[allFormConfigurations[preset.form__name][0].form.name] ? currentForm.controls[allFormConfigurations[preset.form__name][0].form.name].value : '';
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
                        submissionData['targetingJSON'][preset.form__name]['targetedPositions'] = targetedPositions;
                    } else if (preset.form__name === 'dayPartTargeting') {
                        let dayPartValue = { 'timeZone': '', 'dayParts': [] };
                        if (timeZoneValue) {
                            dayPartValue.timeZone = timeZoneValue;
                            if (dayPartTargetingValues) {
                                dayPartTargetingValues.forEach(value => {
                                    dayPartValue = this.setDayPartForSubmission(value, dayPartValue);
                                });
                            } else {
                                if (currentFormValues['dayPartTargeting']) {
                                    currentFormValues['dayPartTargeting'].dayParts.forEach(value => {
                                        value.days = value.days.map(el => { return el.name });
                                        dayPartValue = this.setDayPartForSubmission(value, dayPartValue);
                                    });
                                }
                            }
                        }
                        submissionData['targetingJSON'][preset.form__name] = dayPartValue;
                    } else {
                        const formValues = currentForm.controls[allFormConfigurations[preset.form__name][0].form.name] ? currentForm.controls[allFormConfigurations[preset.form__name][0].form.name].value : '';
                        let valueArr = [];
                        formValues.forEach(value => {
                            if (!Object.values(value).includes('')) {
                                valueArr.push(value);
                            }
                        });
                        submissionData['targetingJSON'][preset.form__name] = valueArr;
                    }
                }
            }
        });

        return submissionData;
    }
}