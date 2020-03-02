import { environment } from '../environments/environment';

export class AppConfig {
    public readonly baseUrl = environment.host;
    public readonly login = environment.host + 'o/token/';

    public readonly todaySection = environment.host + 'core/today-section-data/';
    public readonly summaryInfo = environment.host + 'core/lead-summary-table/';
    public readonly dataTableConfig = environment.host + 'cosmetix/datatableConfigurations/';
    public readonly notchData = environment.host + 'core/top-bar-data/';
    public readonly leadMetadata = environment.host + 'core/lead/';
    public readonly goalDeliveryData = environment.host + 'core/goal/getStateData/?object_state=At Risk,Over Performing,On Track';
    public readonly formConfiguration = environment.host + `cosmetix/formConfiguration/`;
    public readonly goalSummaryPane = environment.host + 'core/goal/getStateData/?object_state=Live,Paused,Completed';
    public readonly dataTableFiltersData = environment.host + 'cosmetix/dataTableFilter/';
    public readonly lineItem = environment.host + 'core/lineItem/';
    public readonly salesxLineItemUrl = environment.host + 'salesx/lineItem/';
    public readonly formGroupConfiguration =  environment.host + 'cosmetix/formGroupConfiguration/';
    public readonly tabConfiguration = environment.host + 'cosmetix/elementTabConfigurations/?noPagination=true&uiElement__name=';
    public readonly lineItemPatch = environment.host + 'salesx/lineItemDetails/';

}
