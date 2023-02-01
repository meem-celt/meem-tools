import { Injectable } from '@angular/core';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { format } from 'date-fns/esm'
import { UtilsService } from './utils.service';
import { Sorting } from '../shared-module/datatable/header-cell/header-cell.component';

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
        return allowed_dimensions.length > 0 ? dimesions.filter(el => allowed_dimensions.includes(el)) : dimesions;
    }

    getAllowedMetrics(report_parameters, allowed_metrics) {
        console.log(report_parameters.metrics, allowed_metrics)
        return allowed_metrics.length > 0 ? report_parameters.metrics.filter(el => allowed_metrics.includes(el.name)) : report_parameters.metrics;
    }

    getSupportedMetrics(dimensions) {
        const globalSupportedMetricsData = {
            "allowed_metric_by_dimensions": {
                "property": ["rate", "total_booked", "pitched"],
                "bu": ["total_booked", "pitched"],
                "dimensionsDict__bu": ["metricsDict__inventory"]
            },
            "exclude_metric_by_dimensions": {
                "brand": ["total_booked"]
            }
        };
        let allowed_metrics = [], exclude_metrics = [];
        if (globalSupportedMetricsData['allowed_metric_by_dimensions'] && globalSupportedMetricsData['exclude_metric_by_dimensions']) {
            const global_allowed_supported_metrics = globalSupportedMetricsData['allowed_metric_by_dimensions'];
            dimensions.forEach(dimension => {
                dimension = dimension.toLowerCase();
                if (global_allowed_supported_metrics && global_allowed_supported_metrics.hasOwnProperty(dimension)
                    && global_allowed_supported_metrics[dimension] && Array.isArray(global_allowed_supported_metrics[dimension])) {
                    allowed_metrics.push(...global_allowed_supported_metrics[dimension])
                }
            });

            const global_exclude_supported_metrics = globalSupportedMetricsData['exclude_metric_by_dimensions'];
            dimensions.forEach(dimension => {
                dimension = dimension.toLowerCase();
                if (global_exclude_supported_metrics && global_exclude_supported_metrics.hasOwnProperty(dimension)
                    && global_exclude_supported_metrics[dimension] && Array.isArray(global_exclude_supported_metrics[dimension])) {
                    exclude_metrics.push(...global_exclude_supported_metrics[dimension])
                }
            });
            return allowed_metrics.filter(el => !exclude_metrics.includes(el));
        }
    }

    getPaginationNode(offset, limit) {
        return {
            "pagination": {
                "offset": offset,
                "limit": limit
            }
        }
    }

    getSortingParams(sortingFilter: Sorting[], reports) {
        let ordering = [];
        const allowed_sorting_keys = reports.dimensions.concat(reports.metrics.map(el => el.name));
        sortingFilter.forEach(sort => {
            if (allowed_sorting_keys.includes(sort.orderingKey)) {
                ordering.push({
                    field_name : sort.orderingKey,
                    sort_order : sort.order == '-' ? 'descending' : 'ascending'
    
                })
            }
        })
        return ordering;
    }

    setDatatableParams(config: any, globalFilter: any, subFilter: any, passed_dimesions = [], sortingFilter, offset, limit) {
        const supported_metrics = this.getSupportedMetrics(passed_dimesions);
        config.reports.forEach(report => {
            report.report_parameters.dimensions = this.getAllowedDimesions(report.report_parameters, passed_dimesions);
            report.report_parameters.metrics = this.getAllowedMetrics(report.report_parameters, supported_metrics);
            report.report_parameters = Object.assign(report.report_parameters, this.getPaginationNode(offset, limit));
            Object.assign(report.report_parameters, { "order_by": this.getSortingParams(sortingFilter, report.report_parameters) });
        });
        return this.setParams({ "params": config }, globalFilter, subFilter);
    }
}
