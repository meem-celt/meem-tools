export class ProgrammaticUtlity {
    public static checkForCalculated_metrics(params, selectedMetric) {
        let calculated_metrics = {
            "fill_rate": "Min(1, impressions__sum / inventory__sum) * 100",
            "ecpm": "Max(1, translated_revenue__sum / impressions__sum * 1000)",
            "ecpm_in_dollars": "Max(1, raw_revenue__sum / impressions__sum * 1000)",
        };
        if (selectedMetric.value == 'ecpm' || selectedMetric.value === 'ecpm_in_dollars' || selectedMetric.value === 'fill_rate') {
            params.report_parameters.metrics = ["impressions", "inventory", "raw_revenue", "translated_revenue"];
            params.report_parameters['calculated_metrics'] = [];
            params.report_parameters['calculated_metrics'].push({
                "name": selectedMetric.value,
                "formula": calculated_metrics[selectedMetric.value],
                "returnType": "float"
            })
            params.report_parameters['calculated_metrics'][selectedMetric.value] = calculated_metrics[selectedMetric.value];
        } else {
            if (params.report_parameters['calculated_metrics']) {
                delete params.report_parameters['calculated_metrics'];
            }
            params.report_parameters.metrics = [selectedMetric.value];
        }
    }
}