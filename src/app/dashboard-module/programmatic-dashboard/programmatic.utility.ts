export class ProgrammaticUtlity {
    public static checkForCalculated_metrics(params, selectedMetric) {
        let calculated_metrics = {
            "fill_rate": "(impressions__sum * 100) / inventory__sum",
            "ecpm": "(translated_revenue__sum * 1000) / impressions__sum",
            "ecpm_in_dollars": "(raw_revenue__sum * 1000) / impressions__sum",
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