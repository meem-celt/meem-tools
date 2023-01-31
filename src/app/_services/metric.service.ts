import { Injectable } from '@angular/core';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { format } from 'date-fns/esm'
import { UtilsService } from './utils.service';

@Injectable({
    providedIn: 'root'
})
export class MetricService {
    constructor(private utilService: UtilsService) {}

    setParams(config: any, globalFilter: any, subFilter: any): any[] {
        let params: any;
        let timeDimension: string;
        let timeLabel = '';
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
        if (globalFilter) {
            if (globalFilter.hasOwnProperty('MonthRange')) {
                timeLabel = 'MonthRange';
            } else if (globalFilter.hasOwnProperty('YearRange')) {
                timeLabel = 'YearRange';
            } else if (globalFilter.hasOwnProperty('DayRange')) {
                timeLabel = 'DayRange';
            }
            Object.keys(globalFilter).forEach(key => {
                let ignoreGlobalFilters = ['time', timeLabel];
                if (config?.ignoreGlobalFilters?.length) {
                    ignoreGlobalFilters = [...ignoreGlobalFilters, ...config.ignoreGlobalFilters];
                }
                if (!ignoreGlobalFilters.includes(key) && globalFilter[key]?.length) {
                    let values = [];
                    globalFilter[key].forEach((value: any) => {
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
                }
            });
        }
        if (subFilter) {
            Object.keys(subFilter).forEach(key => {
                let exists = dimensionFilters.findIndex(filter => filter.field == key);
                if (exists > -1) {
                    dimensionFilters.splice(exists, 1);
                }
                if (!key.includes('compare') && ((subFilter[key] && !Array.isArray(subFilter[key])) 
                    || (Array.isArray(subFilter[key]) && subFilter[key].length))) {
                    let filter = subFilter[key].hasOwnProperty('id') ? subFilter[key]['id'] : (subFilter[key].hasOwnProperty('value') ? subFilter[key]['value'] : subFilter[key]['label']);
                    if (!['dimensionType', 'CustomRange'].includes(key) && (filter || Array.isArray(subFilter[key]))) {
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
                                    value = subFilter['CustomRange'];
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
                                param.report_template.template_name += ' - ' + subFilter[key]['label'];
                            });
                        } else if (key == 'timeDimension') {
                            params.forEach((param: any) => {
                                timeDimension = subFilter[key]['label'].toLowerCase();
                                Object.assign(param.report_parameters, {
                                    'time_dimension': timeDimension,
                                    'order_by': [
                                        {
                                            'field_name': timeDimension
                                        }
                                    ]
                                });
                            });
                        } else if (Array.isArray(subFilter[key])) {
                            let values = [];
                            subFilter[key].forEach((value: any) => {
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
            if (!subFilter?.time && timeLabel) {
                param.report_parameters['date_range'] = {
                    start_date: globalFilter[timeLabel].split(',')[0],
                    end_date: globalFilter[timeLabel].split(',')[1]
                };
            }
            if (param.report_parameters.dimension_filters?.length) {
                rowDimensionFilters = [...rowDimensionFilters, ...param.report_parameters.dimension_filters[0]['filters']];
            }
            if (rowDimensionFilters.length) {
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
            return [{...addedParams}, timeDimension];
        } else {
            return [{...params[0]}, timeDimension];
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

    getAllowedDimesions(report_parameters, passed_dimesions) {
        const allowed_dimensions = report_parameters?.allowed_dimensions ?? [];
        const dimesions = passed_dimesions.length > 0 ? passed_dimesions : report_parameters.dimensions;
        return dimesions.filter(el => allowed_dimensions.includes(el));
    }

    getAllowedMetrics(report_parameters, passed_dimesions) {
        const allowed_metrics = report_parameters?.allowed_metrics ?? []
        const metrics = report_parameters.metrics
        return metrics;
        // let return_metrics = [];
        // console.log(allowed_metrics, metrics)
        // allowed_metrics = metrics.length > 0 ? metrics.filter(el => allowed_metrics.includes(el.name)) : metrics;
        // if (allowed_metrics.length > 0) {
        //     return_metrics = allowed_metrics; 
        // }
        // return return_metrics;
    }

    setDatatableParams(config: any, globalFilter: any, subFilter: any, passed_dimesions: [] = [], sortingFilter) {
        console.log(config, sortingFilter)
        config.reports.forEach(report => {
            report.report_parameters.dimensions = this.getAllowedDimesions(report.report_parameters, passed_dimesions);
            report.report_parameters.metrics = this.getAllowedMetrics(report.report_parameters, passed_dimesions);
        });
        console.log(config);
        return this.setParams({"params": config}, globalFilter, subFilter);
    }
}
