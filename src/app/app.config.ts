import { environment } from '../environments/environment';
import { Injectable } from "@angular/core";


@Injectable()
export class AppConfig {
    gethost() {
        return environment.host;
    }
    
    public readonly baseUrl = this.gethost();
    public readonly login = this.gethost() + 'o/token/';
    public readonly logout = this.gethost() + 'auth/logout/';
    public readonly mfaLoginStep1 = this.gethost() + 'auth/login/'
    public readonly mfaLoginStep2 = this.gethost() + 'accounts/generate_token/'

    public readonly core = this.gethost() + 'core';
    public readonly dataTableConfig = this.gethost() + 'cosmetix/datatableConfigurations/';
    public readonly notchData = this.gethost() + 'core/top-bar-data/';
    public readonly lead = this.gethost() + 'core/lead/';
    public readonly package = this.gethost() + 'core/package/';
    public readonly goalDeliveryData = this.gethost() + 'core/goal/getStateData/?';
    public readonly formConfiguration = this.gethost() + `cosmetix/formConfiguration/`;
    public readonly goalSummaryPane = this.gethost() + 'core/goal/getStateData/?object_state=Live,Paused,Completed';
    public readonly goalDetail = this.gethost() + 'core/goal/';
    public readonly goalSummary = this.gethost() + 'oms/campaignAdTargetSummary/';
    public readonly goalDetailSummary = this.gethost() + 'targeting/targetingViewsetDFP/getTargeting/';
    public readonly dataTableFiltersData = this.gethost() + 'cosmetix/dataTableFilter/';
    public readonly lineItem = this.gethost() + 'core/lineItem/';
    public readonly goal = this.gethost() + 'core/goal/';
    public readonly ticket = this.gethost() + 'core/ticket/';
    public readonly ticketTimeline = this.gethost() + 'core/change_history/get_field_change_data/?content_type__model=ticket&object_id=';
    public readonly salesxLineItemUrl = this.gethost() + 'salesx/lineItem/';
    public readonly radioButtonOptions = this.gethost() + 'cosmetix/radioButtonOptions/';
    public readonly checkboxOptions = this.gethost() + 'cosmetix/checkboxOptions/';
    public readonly dropdownOptions = this.gethost() + 'cosmetix/dropdownOptions/';
    public readonly formGroupConfiguration = this.gethost() + 'cosmetix/formGroupConfiguration/';
    public readonly tabConfiguration = this.gethost() + 'cosmetix/elementTabConfigurations/?noPagination=true&uiElement__name=';
    public readonly lineItemPatch = this.gethost() + 'salesx/lineItemDetails/';
    public readonly channelsAdvertiser = this.gethost() + 'core/channels-advertiser/';
    public readonly channelsAgency = this.gethost() + 'core/channels-agency/';
    public readonly channelsBrands = this.gethost() + 'core/channels-brand/';
    public readonly advanceSearchFilters = this.gethost() + 'cosmetix/advanceFilters/?fields=fields,url&noPagination=true&content_type__model=';
    public readonly activeSearchModel = this.gethost() + 'cosmetix/advanceFilters/?fields=name,model,basic_search_fields_dataKeys,url,icon_classes,controlType,actionPoint&noPagination=true&ordering=orderingNumber';
    public readonly searchHistory = this.gethost() + 'cosmetix/searchHistory/';
    public readonly advertiser = this.gethost() + 'core/advertiser/';
    public readonly agency = this.gethost() + 'core/agency/';
    public readonly brand = this.gethost() + 'core/brand/';
    public readonly ad = this.gethost() + 'core/ad/';
    public readonly creatives = this.gethost() + 'creatives/creative/';
    public readonly creativeTypes = this.gethost() + 'creatives/creative_type/';
    public readonly creativeAsset = this.gethost() + 'creatives/asset/';
    public readonly creativeTracker = this.gethost() + 'creatives/ad_tracker/'; 

    public readonly dealType = this.gethost() + 'core/dealType/';
    public readonly salesPersonMetric = this.gethost() + 'core/salesPersonMetrics/metrics/';
    public readonly base_api = this.gethost() + 'core/base/';
    public readonly salesMonthlyMetrics = this.gethost() + 'core/salesMonthlyMetrics/';
    public readonly targeting = this.gethost() + 'targeting/targetingViewsetDFP/';
    public readonly fillRateMetric = this.gethost() + 'core/salesPersonMetrics/';
    public readonly independentMetrics = this.gethost() + 'core/independentMetrics/';
    public readonly dailyMetrics = this.gethost() + 'core/dailyMetrics/metrics/';
    public readonly channelsSummaryPane = this.gethost() + 'core/campaign/';
    public readonly campaign = this.gethost() + 'core/campaign/';
    public readonly users = this.gethost() + 'core/users/';
    public readonly reportsJob = this.gethost() + 'reports/report_job/';
    public readonly notificationsDevices = this.gethost() + 'notifications/devices/';
    public readonly notifications = this.gethost() + 'notifications/';
    public readonly salesx = this.gethost() + 'salesx';
    public readonly reports = this.gethost() + 'reports/';
    public readonly orgUser = this.gethost() + 'core/org_user/';
    public readonly tabMenu = this.gethost() + 'cosmetix/tabMenuConfigurations/?noPagination=true&uiElement__name=';
    public readonly rateCardJourney = this.gethost() + 'core/rateCardJourney/';
    public readonly rateCardValues = this.gethost() + 'salesx/product-rate/';
    public readonly lineItemOptions = this.gethost() + 'cosmetix/radioButtonOptions/?uiElement__name=basicDetailsComponent&fields=id,name&/';
    public readonly pageComponentActions = this.gethost() + 'cosmetix/pageComponentActions/?noPagination=true';
    public readonly pagePermission = this.gethost() + 'cosmetix/pageAccessibilityPermissions/?noPagination=true';
    public readonly genericAttachments = this.gethost() + 'core/genericAttachments/';
    public readonly addbuttonconfig = this.gethost() + 'cosmetix/addButtonConfigs/?noPagination=true&identifier__name=';
    public readonly componentConfig = this.gethost() + 'cosmetix/componentConfig/?noPagination=true&component_name=';
    public readonly weekDays = this.gethost() + 'targeting/weekDaysDFP/?noPagination=true&fields=id,name&'
    public readonly clientNameConventions = this.gethost() + 'cosmetix/clientNameConventions/?noPagination=true';
    public readonly proposal = this.gethost() + 'core/proposal/';
    public readonly proposalLineItem = this.gethost() + 'core/proposal_lineitem/';
    public readonly adservers = this.gethost() + 'adservers/';
    public readonly requestResetPassword = this.gethost() + 'accounts/password/reset-password/';
    public readonly submitResetPasswordKey = this.gethost() + 'accounts/password/reset-password-key/';
    public readonly dashboard = this.gethost() + 'cosmetix/dashboard/';
    public readonly vpShare = this.gethost() + 'core/vp_share/';
    public readonly widgetTabConfig = this.gethost() + 'cosmetix/tabConfig/';
    public readonly bigbrother = this.gethost() + 'bigbrother/';
    public readonly genericComments = this.gethost() + 'core/genericComment/';
    public readonly voodoo = this.gethost() + 'inventory_forecasting/';
    public readonly newsFeed = this.gethost() + 'core/news_feed/';
    public readonly pushNotification = this.gethost() + 'push_notification/';
    public readonly configuration = this.gethost() + 'cosmetix/configuration/?fields=name,config&noPagination=true&is_active=true&';
    public readonly googleSSOLoginStep1 = this.gethost() + 'accounts/get_google_oauth_link/'
    public readonly googleSSOLoginStep2 = this.gethost() + 'accounts/handle_oauth_auth_code_token_based/'
    public readonly oneloginSSOLoginStep2 = this.gethost() + 'accounts/auth/'
    public readonly eventDates = this.gethost() + 'sdms/supply/get_event_dates/?';
    public readonly slotAvailability = this.gethost() + 'sdms/supply/get_event_datewise_availability/?';
}
