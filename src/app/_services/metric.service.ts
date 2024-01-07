import { Injectable } from '@angular/core';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { Sorting } from '../shared-module/datatable/header-cell/header-cell.component';
import { Utility } from '../_helper/utils';
import { PrefrencesService } from './preferences.service';

@Injectable({
    providedIn: 'root'
})
export class MetricService {
    allowed_denied_metrics_by_dimension = {};

    constructor(private preferences: PrefrencesService) {
        this.preferences.getPreferences().subscribe(result => {
            const allowed_denied_metrics_by_dimension_index = result.findIndex(x => x['name'] === "allowed_denied_metrics_by_dimension");
            if (result[allowed_denied_metrics_by_dimension_index]) {
                this.allowed_denied_metrics_by_dimension = result[allowed_denied_metrics_by_dimension_index]['value'];
            }
        });
    }

    setParams(config: any, filters: any): any {
        config.params = this.getDynamicConfig(config.params, this.getKeyFromFilter(filters));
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
        if (filters) {
            Object.keys(filters).forEach(key => {
                let exists = dimensionFilters.findIndex(filter => filter.field == key);
                if (exists > -1) {
                    dimensionFilters.splice(exists, 1);
                }
                let ignoreFilters = ['dimensionType', 'CustomRange', 'YearRange', 'MonthRange', 'DayRange', 'search', 'search_fields', 'pagination', 'view_by', 'download', 'filterBy', 'sort'];
                if (config?.ignoreGlobalFilters?.length) {
                    ignoreFilters = [...ignoreFilters, ...config.ignoreGlobalFilters];
                }
                if (!key.includes('compare') && ((filters[key] && !Array.isArray(filters[key])) 
                    || (Array.isArray(filters[key]) && filters[key].length))) {
                    let filter = filters[key].hasOwnProperty('id') ? filters[key]['id'] : (filters[key].hasOwnProperty('value') ? filters[key]['value'] : (filters[key].hasOwnProperty('label') ? filters[key]['label'] : (typeof filters[key] == 'string' ? filters[key] : null)));
                    if (!ignoreFilters.includes(key) && (!Utility.checkIfNullOrUndefined(filter) || Array.isArray(filters[key]))) {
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
                            if (filter != 'null') {
                                params.forEach((param: any) => {
                                    param.report_template.template_name += ' - ' + filter;
                                });
                            }
                        } else if (key == 'timeDimension') {
                            params.forEach((param: any) => {
                                Object.assign(param.report_parameters, {
                                    'time_dimension': filter,
                                    'order_by': [
                                        {
                                            'field_name': param.report_parameters?.date_proration ? 'date' : filter
                                        }
                                    ]
                                });
                            });
                        } else if (Array.isArray(filters[key])) {
                            let values = [];
                            filters[key].forEach((value: any) => {
                                if (!isNaN(value.id)) {
                                    values.push(value.id);
                                } else if (value.hasOwnProperty("name") && value.name) {
                                    values.push(value.name);
                                } else {
                                    values.push(value);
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
                    }
                }
            });
        }
        params.forEach((param: any) => {
            let overallDimensionFilters = [];
            (param.report_parameters.dimension_filters ?? [null]).forEach((singleFilter: any) => {
                let rowDimensionFilters = this.getDimensionFilterAnnotate(param.report_parameters?.annotate ?? [], JSON.parse(JSON.stringify(dimensionFilters)));
                if (singleFilter) {
                    rowDimensionFilters = [...rowDimensionFilters, ...param.report_parameters.dimension_filters[0]['filters']];
                }
                if (param?.ignoreFilters) {
                    rowDimensionFilters = rowDimensionFilters.filter(el => !param.ignoreFilters.includes(el.field));
                    delete param.ignoreFilters;
                }
                if (filters?.search) {
                    filters.search.searchFields.forEach((field: string) => {
                        let filter = [{
                            'field': field,
                            'include': true,
                            'operator_string': 'icontains',
                            'value': filters.search.value
                        }];
                        filter = this.getDimensionFilterAnnotate(param.report_parameters?.annotate ?? [], JSON.parse(JSON.stringify(filter)));
                        if (filter?.length && (!config?.allowedCheck || param.report_parameters?.dimensions?.includes(filter[0].field))) {
                            let eachDimensionFilters = [...rowDimensionFilters];
                            eachDimensionFilters.push(filter[0]);
                            overallDimensionFilters.push({ filters: [...eachDimensionFilters] });
                        }
                    });
                } else if (rowDimensionFilters.length) {
                    overallDimensionFilters.push({ filters: [...rowDimensionFilters] });
                }
            });
            if (overallDimensionFilters.length) {
                param.report_parameters.dimension_filters = [...overallDimensionFilters];
            }
        });

        let returnParams: any;

        if (url == 'core/report/') {
            returnParams = {
                reports: [...params]
            };
            Object.entries(config.params).forEach(([key, property]) => {
                if (key != 'reports') {
                    returnParams[key] = property;
                }
            });
        } else {
            returnParams = {...params[0]};
        }

        if (filters?.sort) {
            let ordering = [];
            if (url == 'core/report/') {
                if (returnParams?.metrics?.length) {
                    ordering = [...JSON.parse(JSON.stringify(returnParams.metrics))];
                }
                ordering.forEach((order: any) => {
                    if (order?.order_by) {
                        delete order.order_by;
                    }
                });
                filters.sort.forEach((sort: Sorting) => {
                    let index = ordering.findIndex(field => field.name == sort.orderingKey);
                    if (index > -1) {
                        ordering[index]['order_by'] = sort.order == '-' ? 'descending' : 'ascending';
                    } else {
                        ordering.push({
                            name: sort.orderingKey,
                            df_formula: sort.orderingKey,
                            order_by: sort.order == '-' ? 'descending' : 'ascending',
                            non_metric_field: true
                        });
                    }
                });
                Object.assign(returnParams, {
                    metrics: ordering
                });
            } else {
                filters.sort.forEach((sort: Sorting) => {
                    ordering.push({
                        field_name: sort.orderingKey,
                        sort_order: sort.order == '-' ? 'descending' : 'ascending'
                    });
                });
                Object.assign(returnParams.report_parameters, {
                    order_by: ordering
                });
            }
        }

        if (filters?.download) {
            Object.assign(url == 'core/report/' ? returnParams : returnParams.report_parameters, {
                'meta_in_response': true,
                'download': true
            });
        } else if (filters?.pagination) {
            Object.assign(url == 'core/report/' ? returnParams : returnParams.report_parameters, {
                'meta_in_response': true,
                'pagination': {
                    limit: filters.pagination['value'],
                    offset: filters.pagination['offset']
                }
            });
        }

        return returnParams;
    }

    getKeyFromFilter(filters: any): string[] {
        let keys: string[] = [];
        Object.keys(filters).forEach((key: string) => {
            if (typeof(filters[key]) == "object") {
                if ((Array.isArray(filters[key]) && filters[key].length > 0)
                        || Object.keys(filters[key]).length > 0) {
                    keys.push(key);
                }
            }
        });
        return keys;
    }

    getDynamicConfig(config: any, filter_or_dimensions: string[] = []): any {
        const dynamicConfig = config?.dynamicConfig;
        const lookUpKeys: string[] = dynamicConfig?.lookUpKeys ?? [];
        const filteredValue = filter_or_dimensions.filter((el: string) => lookUpKeys.includes(el));
        if (filteredValue.length > 0) {
            if (dynamicConfig?.report_parameters.hasOwnProperty(filteredValue.join('_'))) {
                Object.assign(config.reports, dynamicConfig.report_parameters[filteredValue.join('_')]);
                return config;
            } else if (dynamicConfig?.report_parameters.hasOwnProperty('default')) {
                Object.assign(config.reports, dynamicConfig.report_parameters[filteredValue.join('_')]);
                return config;
            } else {
                console.error(filteredValue.join("_") + " key doesn't exist please config");
            }
        } else {
            return config;
        }
    }

    formatValue(maxValue: any, value: number, suffix = true, currencyFormat: string, decimalsFormat: number, isPercentage = false, formatValues = true, currencyPrefix = '') {
        if (value === undefined || value === null) {
            return '0';
        }
        let returnValue: any;
        if (isPercentage) {
            returnValue = value.toFixed(2);
        } else {
            if (formatValues) {
                if (maxValue?.si) {
                    returnValue = NumberFormat.nFormatter(value, decimalsFormat, currencyFormat, maxValue.si);
                } else {
                    returnValue = NumberFormat.nFormatter(value, decimalsFormat, currencyFormat);
                    return currencyPrefix + returnValue.value + ' ' + returnValue.symbol;
                }
            } else {
                returnValue = value.toFixed(decimalsFormat);
            }
        }
        returnValue = Number(returnValue).toString();
        if (suffix) {
            returnValue += ' ' + maxValue.symbol
        }
        return currencyPrefix + returnValue;
    }
  
    percentage(showPercentage: boolean, total: number, value: number) {
        if (showPercentage) {
            return '(' + (total != 0 ? ((value / total) * 100).toFixed(2) : 0) + '%)';
        } else {
            return '';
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

    getViewByReportingParameters(report_parameters: any, viewBy: string) {
        if (viewBy && report_parameters && report_parameters.hasOwnProperty(viewBy) && typeof report_parameters[viewBy] == "object") {
            return JSON.parse(JSON.stringify(report_parameters[viewBy]));
        }

        return JSON.parse(JSON.stringify(report_parameters));
    }

    setDatatableParams(config: any, globalFilter: any, subFilter: any, passed_dimesions = [], sortingFilter, offset, limit, download = false) {
        if (config?.allowedCheck && (!config?.url || config.url == 'core/report/')) {
            let reports = [];
            const supported_metrics = this.getSupportedMetrics(passed_dimesions);
            const dynamicConfig = this.getDynamicConfig(JSON.parse(JSON.stringify(config.params)), passed_dimesions);
            dynamicConfig.reports.forEach( report => {
                const dimensions = this.getAllowedDimensions(report.report_parameters, passed_dimesions);
                const metrics = this.getAllowedMetrics(report.report_parameters, supported_metrics);
                if ((dimensions && dimensions.length > 0) || (metrics && metrics.length > 0)) {
                    let t = Object.assign({}, report);
                    t.report_parameters.dimensions = dimensions;
                    t.report_parameters.metrics = metrics;
                    reports.push(t);
                }
            });
            Object.assign(config.params, {"reports": reports});
        }
        let filters = {};
        Object.assign(filters, globalFilter, subFilter);
        if (sortingFilter?.length) {
            Object.assign(filters, { 'sort': sortingFilter });
        }
        if (download) {
            Object.assign(filters, {"download": true});
        } else {
            Object.assign(filters, {"pagination": {
                value: limit,
                offset: offset
            }});
        }
        return this.setParams(config, filters);
    }
}
