import { environment } from '../environments/environment';

export class AppConfig {
    public readonly login = environment.host + 'o/token/';

    public readonly leadSummary = environment.host + 'core/lead/';
    public readonly todaySection = environment.host + 'core/today-section-data/';
    public readonly summaryInfo = environment.host + 'core/lead-summary-table/';
    public readonly leadSummaryTableConfig = environment.host + 'cosmetix/pageDatatableConfigurations/1/getDatatableConfigurations/';
    public readonly notchData = environment.host + 'core/top-bar-data/';
    public readonly leadMetadata = environment.host + 'core/lead/';
    // public readonly leadRevenueData = environment.host + 'core/lead/' + lead_id + '/get_revenue_data/';
    public readonly goalDeliveryData = environment.host + 'core/campaignDS/';
    public readonly goalSummaryPane = environment.host + 'core/campaignDS/test/';
}
