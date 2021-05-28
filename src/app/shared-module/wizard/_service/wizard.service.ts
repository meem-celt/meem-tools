import { BehaviorSubject } from "rxjs";
import { Injectable } from '@angular/core';

@Injectable()
export class WizardService {
    constructor() { }

    private editModeTabsVisited = new BehaviorSubject<[]>([]);
    private submitted = new BehaviorSubject<boolean>(false);
    private clearDisplayData = new BehaviorSubject<boolean>(false);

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

    toFormSubmitValue(formValue: any,leadId) {
        let value = {};
        Object.keys(formValue).forEach(key => {
            switch (key) {
                case 'billable_metric':
                case 'brand':
                    if(formValue[key]) {
                        value[key] = formValue[key].id;
                    }
                    break;
                case 'lead':
                    if(formValue[key] && !leadId) {
                        value[key] = formValue[key].id;
                    }
                    break;
                case 'lineItemDateRange':
                    let dates = formValue[key];
                    let start = new Date(dates[0]).toISOString();
                    value['startDate'] = start.split('T')[0];
                    value['startTime'] = start.split('T')[1];
                    value['startTime'] = value['startTime'].split('.')[0];

                    let end = new Date(dates[1]).toISOString();

                    value['endDate'] = end.split('T')[0];
                    value['endTime'] = end.split('T')[1];
                    value['endTime'] = value['endTime'].split('.')[0];

                    break;
                case 'name':
                case 'lineItemOption':
                case 'value':
                case 'rateCard':
                case 'original_value':
                case 'originalRate':
                case 'quantity':
                case 'rate':
                case 'lineitem_type':
                    value[key] = formValue[key];
                    break;
                default:
                    break;
            }
        })
        return value;
    }
}