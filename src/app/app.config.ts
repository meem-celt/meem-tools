import { environment } from '../environments/environment';

export class AppConfig {
    public readonly baseUrl = environment.host;
    public readonly login = environment.host + 'o/token/';

    public readonly todaySection = environment.host + 'core/today-section-data/';
    public readonly summaryInfo = environment.host + 'core/lead-summary-table/';
    public readonly dataTableConfig = environment.host + 'cosmetix/pageDatatableConfigurations/?depth=2&noPagination=true&pae__name=';
    public readonly notchData = environment.host + 'core/top-bar-data/';
    public readonly dataTableFiltersData = environment.host + 'cosmetix/dataTableFilter/';
    public readonly formConfiguration = environment.host + `cosmetix/formConfiguration/`;
}
