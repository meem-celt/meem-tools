import { Injectable } from '@angular/core';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { format } from 'date-fns/esm'
import { UtilsService } from './utils.service';
import { Sorting } from '../shared-module/datatable/header-cell/header-cell.component';
import { PrefrencesService } from './preferences.service';
import _ from 'lodash';

@Injectable({
    providedIn: 'root'
})
export class MetricService {
    allowed_denied_metrics_by_dimension = {};

    constructor(private utilService: UtilsService,
        private preferences: PrefrencesService) {
        this.preferences.getPreferences().subscribe(result => {
            const allowed_denied_metrics_by_dimension_index = result.findIndex(x => x['name'] === "allowed_denied_metrics_by_dimension");
            if (result[allowed_denied_metrics_by_dimension_index]) {
                this.allowed_denied_metrics_by_dimension = result[allowed_denied_metrics_by_dimension_index]['value'];
            }
        });
    }

    setParams(config: any, filters: any, viewBy="default"): any {
        let params: any;
        let dimensionFilters = [];
        let url = config?.url ?? 'core/report/';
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
        config.params.metrics = this.getViewByMetric(config.params, viewBy);
        if (filters) {
            Object.keys(filters).forEach(key => {
                let exists = dimensionFilters.findIndex(filter => filter.field == key);
                if (exists > -1) {
                    dimensionFilters.splice(exists, 1);
                }
                let ignoreFilters = ['dimensionType', 'CustomRange', 'YearRange', 'MonthRange', 'DayRange', 'search'];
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
                                    // 'meta_in_response': true,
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
                                } else if (value.hasOwnProperty("name") && value.name) {
                                    values.push(value.name);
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
            let rowDimensionFilters = this.getDimensionFilterAnnotate(param.report_parameters?.annotate ?? [], _.cloneDeep(dimensionFilters));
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


    getDimensionFilterAnnotate(annotate, dimensionFilters) {
        let newDimensionsFilter  = [];
        if (annotate.length > 0) {
            dimensionFilters.forEach(el => {
                let t = el;
                if (el?.field) {
                    const filterd_annotate = annotate.filter(an => an.name == el.field);
                    if (filterd_annotate && filterd_annotate.length > 0) {
                        t.field = filterd_annotate[0].field;
                    }
                }
                newDimensionsFilter.push(t);
            });
        } else {
            newDimensionsFilter = [...dimensionFilters];
        }
        return newDimensionsFilter;
    }

    getAllowedDimensions(report_parameters, passed_dimesions) {
        const allowed_dimensions = report_parameters?.dimensions ?? [];
        const annotate = report_parameters?.annotate ?? [];
        const dimesions = passed_dimesions.length > 0 ? passed_dimesions : report_parameters.dimensions;
        const annotate_allowed_dimesions = annotate.filter(el => dimesions.includes(el['name'])).map(el => el.field);
        return allowed_dimensions.length > 0 ? dimesions.concat(annotate_allowed_dimesions).filter(el => allowed_dimensions.includes(el)) : dimesions;

    }

    getAllowedMetrics(report_parameters, allowed_metrics) {
        return allowed_metrics.length > 0 ? report_parameters.metrics.filter(el => allowed_metrics.includes(el.name)) : report_parameters.metrics;
    }

    getSupportedMetrics(dimensions) {
        let allowed_metrics = [], exclude_metrics = [];
        if (this.allowed_denied_metrics_by_dimension['allowed_metric_by_dimensions'] && this.allowed_denied_metrics_by_dimension['exclude_metric_by_dimensions']) {
            const global_allowed_supported_metrics = this.allowed_denied_metrics_by_dimension['allowed_metric_by_dimensions'];
            dimensions.forEach(dimension => {
                if (global_allowed_supported_metrics && global_allowed_supported_metrics.hasOwnProperty(dimension)
                    && global_allowed_supported_metrics[dimension] && Array.isArray(global_allowed_supported_metrics[dimension])) {
                    allowed_metrics.push(...global_allowed_supported_metrics[dimension])
                }
            });
            const global_exclude_supported_metrics = this.allowed_denied_metrics_by_dimension['exclude_metric_by_dimensions'];
            dimensions.forEach(dimension => {
                if (global_exclude_supported_metrics && global_exclude_supported_metrics.hasOwnProperty(dimension)
                && global_exclude_supported_metrics[dimension] && Array.isArray(global_exclude_supported_metrics[dimension])) {
                    exclude_metrics.push(...global_exclude_supported_metrics[dimension])
                }
            });
            return allowed_metrics.filter(el => !exclude_metrics.includes(el));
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

    getViewByMetric(report_parameters, viewBy) {
        const metrics = report_parameters.metrics;
        if (metrics && Array.isArray(metrics)) {
            return metrics;
        } else if (metrics && typeof(metrics) == "object") {
            if (metrics.hasOwnProperty(viewBy)) {
                return metrics[viewBy]
            } else if (metrics.hasOwnProperty('default')) {
                return metrics['default'];
            }
        }
    }

    setDatatableParams(config: any, globalFilter: any, subFilter: any, passed_dimesions = [], sortingFilter, viewBy, offset, limit) {
        let reports = [];
        const supported_metrics = this.getSupportedMetrics(passed_dimesions);
        config.reports.forEach( report => {
            const dimensions = this.getAllowedDimensions(report.report_parameters, passed_dimesions);
            const metrics = this.getAllowedMetrics(report.report_parameters, supported_metrics);
            if ((dimensions && dimensions.length > 0) || (metrics && metrics.length > 0)) {
                let t = Object.assign({}, report);
                t.report_parameters.dimensions = dimensions;
                t.report_parameters.metrics = metrics;
                Object.assign(t.report_parameters, { "order_by": this.getSortingParams(sortingFilter, report.report_parameters) });
                reports.push(t);
            }
        });
        const pagination = {
            value: limit,
            offset: offset
        }
        const updated_config = Object.assign(config, {"reports": reports});
        return this.setParams({ "params": updated_config }, Object.assign({}, globalFilter, subFilter, {"pagination": false}), viewBy);
    }
}
