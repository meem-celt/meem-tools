import { Utility } from 'src/app/_helper/utils';
import { DTMeta } from '../_models/datatable.model';

export class DtExtraFilterUtils {
    static getMetaFilter(dtMeta) {
        let extraFilters = {};
        if (Array.isArray(dtMeta)) {
            dtMeta.forEach((el: DTMeta) => {
                if (el.type === 'filter') {
                    extraFilters[el.key] = this.getFilterValues(el.value)
                }
            });
        }
        return extraFilters;
    }

    static getFilterValues(string: string) {
        let returnValue;
        switch (string) {
            case ("todayDate"):
                returnValue = Utility.dateFormattingToDjangoStyle(new Date())
                break;
        }
        return returnValue;
    }
    
    static paginate(array, page_size, page_number) {
        // human-readable page numbers usually start with 1, so we reduce 1 in the first argument
        return array.slice((page_number - 1) * page_size, page_number * page_size);
    }
}
