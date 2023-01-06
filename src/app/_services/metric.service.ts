import { Injectable } from '@angular/core';
import { addDays, differenceInMonths, format, startOfToday, startOfTomorrow } from 'date-fns/esm';

@Injectable({
    providedIn: 'root'
})
export class MetricService {
    setParams(config: any, globalFilter: any, subFilter: any): any[] {
        let params: any;
        let timeDimension: string;

        if (!config.url || config.url == 'core/report/') {
            params = [...config.params];
            params.forEach((param: any) => {
                if (!param.report_parameters) {
                param.report_parameters = {};
                }
            });
            let timeLabel = globalFilter.hasOwnProperty('MonthRange') ? 'MonthRange' : (globalFilter.hasOwnProperty('YearRange') ? 'YearRange' : 'DayRange');
            let dimensionFilters = [];
            Object.keys(globalFilter).forEach(key => {
                if (key != 'time' && key != (timeLabel) && globalFilter[key]?.length) {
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
            if (subFilter) {
                Object.keys(subFilter).forEach(key => {
                    let exists = dimensionFilters.findIndex(filter => filter.field == key);
                    if (exists > -1) {
                        dimensionFilters.splice(exists, 1);
                    }
                    if (!key.includes('compare') && subFilter[key] && 
                        (!Array.isArray(subFilter[key]) || (Array.isArray(subFilter[key]) && subFilter[key].length))) {
                        let filter = subFilter[key].hasOwnProperty('id') ? subFilter[key]['id'] : (subFilter[key].hasOwnProperty('value') ? subFilter[key]['value'] : subFilter[key]['label']);
                        if (!['dimensionType', 'CustomRange'].includes(key) && (filter || Array.isArray(subFilter[key]))) {
                            if (key == 'time') {
                                let value = '';
                                switch(filter) {
                                    case 'Tomorrow':
                                        value = format(startOfTomorrow(), 'yyyy-MM-dd');
                                        value += ',' + value;
                                        break;
                                    case 'Today':
                                        value = format(startOfToday(), 'yyyy-MM-dd');
                                        value += ',' + value;
                                        break;
                                    case 'Next 7 days':
                                        value = format(startOfToday(), 'yyyy-MM-dd');
                                        value += ',' + format(addDays(new Date(), 6), 'yyyy-MM-dd');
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
                            } else if (key == 'dimension') {
                                let value = filter;
                                let dimensions = [];
                                if (value.includes(',')) {
                                dimensions = [...value.split(',')];
                                } else {
                                dimensions.push(value);
                                }
                                params.forEach((param: any) => {
                                param.report_parameters.dimensions = [...dimensions];
                                });
                            } else if (key == 'metric') {
                                params.forEach((param: any) => {
                                param.report_parameters.metrics = [filter];
                                });
                                config = Object.assign(config, {
                                metrics: [{ key: filter, name: subFilter[key]['label'] }]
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
                if (!subFilter?.time) {
                    param.report_parameters['date_range'] = {
                        start_date: globalFilter[timeLabel].split(',')[0],
                        end_date: globalFilter[timeLabel].split(',')[1]
                    };
                }
                if (param.report_parameters.dimension_filters?.length) {
                 dimensionFilters = [...dimensionFilters, ...param.report_parameters.dimension_filters[0]['filters']];
                }
                if (dimensionFilters.length) {
                    param.report_parameters.dimension_filters = [{
                        filters: [...dimensionFilters]
                    }];
                }
                if (config?.order_by) {
                Object.assign(param.report_parameters, {
                    'order_by': [
                        {
                            'field_name': config.order_by,
                            'sort_order': 'descending'
                        }
                    ]
                });
                } else if ((!subFilter?.time && ['Bar', 'Line', 'Combine'].includes(config.chartType) && 
                    !config?.dimensions) || config?.time_dimension) {
                if (config?.rangeBasedDimension && timeLabel.replace('Range', '') == 'Month' 
                    && differenceInMonths(new Date(param.report_parameters.date_range.end_date), new Date(param.report_parameters.date_range.start_date)) == 0) {
                    timeDimension = 'day';
                } else {
                    timeDimension = (timeLabel.replace('Range', '') == 'Month' ? 'monthly' : timeLabel.replace('Range', '').toLowerCase());
                }
                Object.assign(param.report_parameters, {
                    'time_dimension': timeDimension,
                    'order_by': [
                        {
                            'field_name': timeDimension
                        }
                    ]
                });
                } else {
                    if (param.report_parameters['time_dimension']) {
                        delete param.report_parameters['time_dimension'];
                    }
                    if (param.report_parameters['order_by']) {
                        delete param.report_parameters['order_by'];
                    }
                }
            });

            return [[...params], timeDimension];
        } else {
            let timeLabel = globalFilter.hasOwnProperty('MonthRange') ? 'MonthRange' : (globalFilter.hasOwnProperty('YearRange') ? 'YearRange' : 'DayRange');
            params.report_parameters.date_range.start_date = globalFilter[timeLabel].split(',')[0];
            params.report_parameters.date_range.end_date = globalFilter[timeLabel].split(',')[1];
            params.report_parameters.dimension_filters = [];
            if (config.chart_meta?.dimensionFilters) {
                params.report_parameters.dimension_filters = [...config.chart_meta.dimensionFilters];
            }
            let dimension_filter = {
            'filters': []
            };
            Object.keys(globalFilter).forEach(key => {
                if (key != 'time' && key != (timeLabel) && globalFilter[key]?.length) {
                    let values = [];
                    globalFilter[key].forEach((value: any) => {
                        if (!isNaN(value.id)) {
                            values.push(value.id);
                        }
                    });
                    dimension_filter.filters.push({
                        'field': key,
                        'include': true,
                        'operator_string': 'in',
                        'value': values
                    });
                }
            });
            if (subFilter) {
                Object.keys(subFilter).forEach(key => {
                    let exists = dimension_filter.filters.findIndex(filter => filter.field == key);
                    if (exists > -1) {
                        dimension_filter.filters.splice(exists, 1);
                    }
                    if (!key.includes('compare') && subFilter[key] && 
                        (!Array.isArray(subFilter[key]) || (Array.isArray(subFilter[key]) && subFilter[key].length))) {
                        let filter = subFilter[key].hasOwnProperty('id') ? subFilter[key]['id'] : (subFilter[key].hasOwnProperty('value') ? subFilter[key]['value'] : subFilter[key]['label']);
                        if (!['dimensionType', 'CustomRange'].includes(key) && (filter || Array.isArray(subFilter[key]))) {
                            if (key == 'time') {
                            let timeKey = config.chart_meta.timeKey;
                            let value = '';
                            switch(filter) {
                                case 'Tomorrow':
                                value = format(startOfTomorrow(), 'yyyy-MM-dd');
                                value += ',' + value;
                                break;
                                case 'Today':
                                value = format(startOfToday(), 'yyyy-MM-dd');
                                value += ',' + value;
                                break;
                                case 'Next 7 days':
                                value = format(startOfToday(), 'yyyy-MM-dd');
                                value += ',' + format(addDays(new Date(), 6), 'yyyy-MM-dd');
                                break;
                                case 'Custom':
                                value = subFilter['CustomRange'];
                                break;
                            }
                            if (value?.length) {
                                dimension_filter.filters.push({
                                'field': timeKey + '__range',
                                'include': true,
                                'operator_string': '=',
                                'value': value.split(',')
                                });
                            }
                            } else if (key == 'dimension') {
                                let value = filter;
                                let dimensions = [];
                                if (value.includes(',')) {
                                    dimensions = [...value.split(',')];
                                } else {
                                    dimensions.push(value);
                                }
                                params.report_parameters.dimensions = [...dimensions];
                            } else if (key == 'metric') {
                                params.report_parameters.metrics = [filter];
                                config = Object.assign(config, {
                                    metrics: [{ key: filter, name: subFilter[key]['label'] }]
                                });
                            } else if (Array.isArray(subFilter[key])) {
                                let values = [];
                                subFilter[key].forEach((value: any) => {
                                    if (!isNaN(value.id)) {
                                    values.push(value.id);
                                    }
                                });
                                dimension_filter.filters.push({
                                    'field': key,
                                    'include': true,
                                    'operator_string': 'in',
                                    'value': values
                                });
                            } else {
                                dimension_filter.filters.push({
                                    'field': filter == 'null' ? (key + '__isnull') : key,
                                    'include': true,
                                    'operator_string': '=',
                                    'value': filter == 'null' ? true : filter
                                });
                            }

                            // if (config?.chart_meta?.replaceCalculatedMetrics && key == config.chart_meta.replaceCalculatedMetrics.key) {
                            //     params.report_parameters['calculated_metrics'] = Object.assign({}, this.calculatedMetrics);
                            //     Object.keys(params.report_parameters['calculated_metrics']).forEach(metric => {
                            //         params.report_parameters['calculated_metrics'][metric] = params.report_parameters['calculated_metrics'][metric].replace('{0}', subFilter[key][config.chart_meta.replaceCalculatedMetrics.field]);
                            //     });
                            // }
                        }
                    }
                });
            }
            params.report_parameters.dimension_filters.push(dimension_filter);
            if (config.chart_meta?.order_by) {
                Object.assign(params.report_parameters, {
                    'order_by': [
                        {
                            'field_name': (config.chart_meta.order_by + '__sum'),
                            'sort_order': 'descending'
                        }
                    ]
                });
            } else if ((!config.chart_meta?.timeKey && ['Bar', 'Line', 'Combine'].includes(config.chartType) && 
                !config.chart_meta?.dimensionAxis) || config.chart_meta?.time_dimension) {
                if (config.chart_meta?.rangeBasedDimension && timeLabel.replace('Range', '') == 'Month' 
                    && differenceInMonths(new Date(params.report_parameters.date_range.end_date), new Date(params.report_parameters.date_range.start_date)) == 0) {
                    timeDimension = 'day';
                } else {
                    timeDimension = (timeLabel.replace('Range', '') == 'Month' ? 'monthly' : timeLabel.replace('Range', '').toLowerCase());
                }
                Object.assign(params.report_parameters, {
                    'time_dimension': timeDimension,
                    'order_by': [
                        {
                            'field_name': timeDimension
                        }
                    ]
                });
            } else {
                if (params.report_parameters['time_dimension']) {
                    delete params.report_parameters['time_dimension'];
                }
                if (params.report_parameters['order_by']) {
                    delete params.report_parameters['order_by'];
                }
            }

            return [{...params}, timeDimension];
        }
    }
}
