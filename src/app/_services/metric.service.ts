import { Injectable } from '@angular/core';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { format } from 'date-fns/esm'
import { UtilsService } from './utils.service';

@Injectable({
    providedIn: 'root'
})
export class MetricService {
    constructor(private utilService: UtilsService) {}

    setParams(config: any, filters: any): any {
        let params: any;
        let dimensionFilters = [];
        let url = config.url ?? 'core/report/';

        if (url == 'core/report/') {
            params = [...JSON.parse(JSON.stringify(config.params.reports))];
        } else {
            params = [{...JSON.parse(JSON.stringify(config.params))}];
        }
        
        params.forEach((param: any) => {
            if (!param.report_parameters) {
                param.report_parameters = {};
            }
        });
        if (filters) {
            Object.keys(filters).forEach(key => {
                let exists = dimensionFilters.findIndex(filter => filter.field == key);
                if (exists > -1) {
                    dimensionFilters.splice(exists, 1);
                }
                let ignoreFilters = ['time', 'dimensionType', 'CustomRange', 'YearRange', 'MonthRange', 'DayRange', 'search'];
                if (config?.ignoreGlobalFilters?.length) {
                    ignoreFilters = [...ignoreFilters, ...config.ignoreGlobalFilters];
                }
                if (!key.includes('compare') && ((filters[key] && !Array.isArray(filters[key])) 
                    || (Array.isArray(filters[key]) && filters[key].length))) {
                    let filter = filters[key].hasOwnProperty('id') ? filters[key]['id'] : (filters[key].hasOwnProperty('value') ? filters[key]['value'] : filters[key]['label']);
                    if (!ignoreFilters.includes(key) && (filter || Array.isArray(filters[key]))) {
                        if (key == 'time') {
                            let value = '';
                            switch(filter) {
                                case 'Tomorrow':
                                    value = '<today> + days=1';
                                    value += ',' + value;
                                    break;
                                case 'Today':
                                    value = '<today>';
                                    value += ',' + value;
                                    break;
                                case 'Next 7 days':
                                    value = '<today>';
                                    value += ',' + '<today> + days=6';
                                    break;
                                case 'Custom':
                                    value = filters['CustomRange'];
                                    break;
                                case 'Year':
                                    value = filters['YearRange'];
                                    break;
                                case 'Month':
                                    value = filters['MonthRange'];
                                    break;
                                case 'Day':
                                    value = filters['DayRange'];
                                    break;
                            }
                            if (value?.length) {
                                params.forEach((param: any) => {
                                    param.report_parameters['date_range'] = {
                                        start_date: value.split(',')[0],
                                        end_date: value.split(',')[1]
                                    };
                                });
                            }
                        } else if (['dimension', 'metric', 'dimensionFilter'].includes(key)) {
                            params.forEach((param: any) => {
                                param.report_template.template_name += ' - ' + filters[key]['label'];
                            });
                        } else if (key == 'timeDimension') {
                            let timeDimension = filters[key]['label'].toLowerCase();
                            params.forEach((param: any) => {
                                Object.assign(param.report_parameters, {
                                    'time_dimension': timeDimension,
                                    'order_by': [
                                        {
                                            'field_name': timeDimension
                                        }
                                    ]
                                });
                            });
                        } else if (key == 'pagination') {
                            params.forEach((param: any) => {
                                Object.assign(param.report_parameters, {
                                    'meta_in_response': true,
                                    'pagination': {
                                        limit: filters[key]['value'],
                                        offset: filters[key]['offset']
                                    }
                                });
                            });
                        } else if (Array.isArray(filters[key])) {
                            let values = [];
                            filters[key].forEach((value: any) => {
                                if (!isNaN(value.id)) {
                                    values.push(value.id);
                                }
                            });
                            dimensionFilters.push({
                                'field': key,
                                'include': true,
                                'operator_string': 'in',
                                'value': values
                            });
                        } else {
                            dimensionFilters.push({
                                'field': filter == 'null' ? (key + '__isnull') : key,
                                'include': true,
                                'operator_string': '=',
                                'value': filter == 'null' ? true : filter
                            });
                        }
            
                        // if (config?.replaceCalculatedMetrics && key == config.replaceCalculatedMetrics.key) {
                        //   params.report_parameters['calculated_metrics'] = Object.assign({}, this.calculatedMetrics);
                        //   Object.keys(params.report_parameters['calculated_metrics']).forEach(metric => {
                        //     params.report_parameters['calculated_metrics'][metric] = params.report_parameters['calculated_metrics'][metric].replace('{0}', subFilter[key][config.replaceCalculatedMetrics.field]);
                        //   });
                        // }
                    }
                }
            });
        }
        params.forEach((param: any) => {
            let rowDimensionFilters = [...dimensionFilters];
            if (param.report_parameters.dimension_filters?.length) {
                rowDimensionFilters = [...rowDimensionFilters, ...param.report_parameters.dimension_filters[0]['filters']];
            }
            if (filters?.search) {
                let overallDimensionFilters = [];
                filters.search.searchFields.forEach((field: string) => {
                    let eachDimensionFilters = [...rowDimensionFilters];
                    eachDimensionFilters.push({
                        'field': field,
                        'include': true,
                        'operator_string': 'icontains',
                        'value': filters.search.value
                    });
                    overallDimensionFilters.push({
                        filters: [...eachDimensionFilters]
                    });
                });
                param.report_parameters.dimension_filters = [...overallDimensionFilters];
            } else if (rowDimensionFilters.length) {
                param.report_parameters.dimension_filters = [{
                    filters: [...rowDimensionFilters]
                }];
            }
        });

        if (url == 'core/report/') {
            let addedParams = {
                reports: [...params]
            };
            Object.entries(config.params).forEach(([key, property]) => {
                if (key != 'reports') {
                    addedParams[key] = property;
                }
            });
            return {...addedParams};
        } else {
            return {...params[0]};
        }
    }

    formatValue(maxValue: any, value: number, suffix = true, currencyFormat: string, decimalsFormat: number, isPercentage = false, formatValues = true) {
        if (value === undefined || value === null) {
            return 0;
        }
        let returnValue: any;
        if (isPercentage) {
            returnValue = value.toFixed(2);
        } else {
            if (formatValues) {
                returnValue = NumberFormat.nFormatter(value, decimalsFormat, currencyFormat, maxValue.si)
            } else {
                returnValue = value.toFixed(decimalsFormat);
            }
        }
        returnValue = Number(returnValue);
        if (suffix) {
            returnValue += ' ' + maxValue.symbol
        }
        return returnValue;
    }
  
    percentage(showPercentage: boolean, total: number, value: number) {
        if (showPercentage) {
            return '(' + (total != 0 ? ((value / total) * 100).toFixed(2) : 0) + '%)';
        } else {
            return '';
        }
    }

    downloadFile(config: any, data: any[], columns: any[], timely: string) {
        let title = config.title ?? 'chart';
        this.utilService.setToast('', { html: '<div class="spinner-border text-primary" role="status"><span class="sr-only">Loading...</span></div><span class="ml-2 d-color sbh-14">The data is being downloaded &nbsp;&nbsp;</span><span class="t-14 l-color">' + title + '</span>' });
        let time_dimension = timely ? (timely.substring(0, 1) + timely.substring(1).replace('ly', '')) : '';
        let response = [
            columns.map((column: any) => column.name == 'time_dimension' ? time_dimension : column.name),
            ...data.map((row: any) => {
                let output = [];
                columns.forEach((column: any) => output.push(this.formatDownloadData(row[column.key == 'time_dimension' ? timely : column.key], column?.type, timely)));
                return output;
            })
        ].map(e => e.join(",")).join("\n");
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += response;
        let encodedUri = encodeURI(csvContent);
        let link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', title + '.csv');
        link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
        this.utilService.clearToast();
        this.utilService.setToast(title + ' downloaded successfully');
    }

    formatDownloadData(value: any, type: string, timely: string) {
        if (!type) {
            return value;
        }
        if (type == 'percentage') {
            return Number(value.toFixed(2)) + ' %'
        } else if (type == 'date') {
            return format(new Date(value), "dd MMM '\''") + format(new Date(value), "yy");
        } else if (type == 'time_dimension') {
            if (timely == 'month') {
                return format(new Date(value), "MMM '\''") + format(new Date(value), "yy");
            } else if (timely == 'year') {
                return format(new Date(value), "yyyy");
            } else {
                return format(new Date(value), "dd MMM");
            }
        }
    }
}
