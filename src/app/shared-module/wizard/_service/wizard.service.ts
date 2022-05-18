import { BehaviorSubject } from "rxjs";
import { Injectable } from '@angular/core';
import { format } from 'date-fns';

@Injectable()
export class WizardService {
    constructor() { }

    private editModeTabsVisited = new BehaviorSubject<[]>([]);
    private submitted = new BehaviorSubject<boolean>(false);
    private clearDisplayData = new BehaviorSubject<boolean>(false);
    edit = false;

    getClearDisplayData() {
        return this.clearDisplayData.asObservable();
    }
    setClearDisplayData(state) {
        return this.clearDisplayData.next(state);
    }
    getSubmitted() {
        return this.submitted.asObservable();
    }
    setSubmitted(state) {
        this.submitted.next(state);
    }
    getEditModesTabsVisited() {
        return this.editModeTabsVisited.asObservable();
    }
    setEditModesTabVisited(state) {
        this.editModeTabsVisited.next(state);
    }

    toFormSubmitValue(leadId: boolean) {
        let formValue = JSON.parse(sessionStorage.getItem('wizard'));
        let value = {};
        Object.keys(formValue).forEach(key => {
            switch (key) {
                case 'roDoc':
                case 'billable_metric':
                case 'brand':
                case 'lineItemOption':
                case 'lineItem_bulk_upload_config': 
                    if(formValue && formValue[key] && formValue[key].hasOwnProperty('id')) {
                        value[key] = formValue[key].id;
                    }else if(formValue && formValue[key]){
                        value[key] = formValue[key];
                    }else if(formValue && !formValue[key]){
                        value[key] = '';
                    }
                    break;
                case 'lead':
                    if(formValue && formValue[key] && !leadId) {
                        value[key] = formValue[key].id;
                    }
                    break;
                case 'lineItemDateRange':
                    let dates = formValue[key];

                    value['startDate'] = format(new Date(dates[0]), 'yyyy-MM-dd');
                    value['startTime'] = format(new Date(dates[0]), 'HH:mm:ss');

                    value['endDate'] = format(new Date(dates[1]), 'yyyy-MM-dd');
                    value['endTime'] = format(new Date(dates[1]), 'HH:mm:ss');

                    break;
                case 'startDate':
                case 'startTime':
                case 'endDate':
                case 'endTime':
                case 'name':
                case 'value':
                case 'original_value':
                case 'originalRate':
                case 'quantity':
                case 'rate':
                case 'lineitem_type':
                case 'customDuration':   
                    value[key] = formValue[key];
                    break;
                case 'rateCard':
                    if (typeof formValue[key] == 'object') {
                        value[key] = formValue[key]['id'];
                    } else {
                        value[key] = formValue[key];
                    }
                    break;
                default:
                    break;
            }
        })
        return value;
    }
}