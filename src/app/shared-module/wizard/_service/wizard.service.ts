import { Injectable } from '@angular/core';

@Injectable()
export class WizardService {
    constructor() {}

    toFormSubmitValue(formValue: any) {
        let value = {};

        Object.keys(formValue).forEach(key => {
            switch(key) {
                case 'rateCard':
                case 'lead':
                case 'brand':
                    value[key] = formValue[key].id;
                    break;
                case 'lineItemDateRange':
                    let dates = formValue[key].split(',');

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
                case 'originalRate':
                case 'quantity':
                case 'rate':
                    value[key] = formValue[key];
                    break;
                default:
                    break;
            }
        })
        return value;
    }
}