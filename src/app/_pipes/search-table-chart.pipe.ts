import { Pipe, PipeTransform } from '@angular/core';
@Pipe({
    name: 'searchTableChart'
})
export class SearchTableChartPipe implements PipeTransform {
    transform(value: Array<any>, searchFields: Array<string>, searchValue: string): Array<any> {
        if (value?.length) {
            if (searchValue && searchFields?.length) {
                return value.filter(row => {
                    let contains = false;
                    for (let i = 0; i < searchFields.length; i++) {
                        if (row[searchFields[i]].toString().toLowerCase().includes(searchValue.toLowerCase())) {
                            contains = true;
                            break;
                        }
                    }
                    return contains;
                });
            } else {
                return value;
            }
        } else {
            return [];
        }
    }
}
