export class ProgrammaticUtlity {
    public static checkForCalculated_metrics(params, selectedMetric) {
        let calculated_metrics = {
            "fill_rate": "data.apply(lambda row: min(1, row.impressions__sum/row.inventory__sum) * 100 if row.inventory__sum > 0 else 0, axis = 1)",
            "ecpm": "data.apply(lambda row: max(1, row.translated_revenue__sum/row.impressions__sum * 1000) if row.impressions__sum > 0 else 0, axis = 1)",
            "ecpm_in_dollars": "data.apply(lambda row: max(1, row.raw_revenue__sum/row.impressions__sum * 1000) if row.impressions__sum > 0 else 0, axis = 1)",
        };
        if (selectedMetric.value == 'ecpm' || selectedMetric.value === 'ecpm_in_dollars' || selectedMetric.value === 'fill_rate') {
            params.report_parameters.metrics = ["impressions", "inventory", "raw_revenue", "translated_revenue"];
            params.report_parameters['calculated_metrics'] = {};
            params.report_parameters['calculated_metrics'][selectedMetric.value] = calculated_metrics[selectedMetric.value];
        } else {
            if (params.report_parameters['calculated_metrics']) {
                delete params.report_parameters['calculated_metrics'];
            }
            params.report_parameters.metrics = [selectedMetric.value];
        }
    }
}