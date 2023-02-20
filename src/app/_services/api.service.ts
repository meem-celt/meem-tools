import { Injectable } from '@angular/core';
import { lastValueFrom, Observable } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AppConfig } from '../app.config';

import { LoginModel } from '../_models/login';
import { Notch } from '../global-module/top-header/notch/notch';
import { GoalStateObject } from '../core-module/lead-detail/delivery-status/delivery-status'
import { LineItemTargetingObject } from '../_models/lineItemDetail';
import { DataTableConfirgurations } from '../_models/datatable.model';
import { Tabs } from '../_models/tab.model';
import { HttpClientService } from './http-client.service';
import { ConfigurationModel } from '../_models/configuration.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  constructor(private http: HttpClient,
    private cacheHttp: HttpClientService,
    private config: AppConfig) { }

  private headers = new HttpHeaders({
    'Content-Type': 'application/json; charset=utf-8',
    'Accept': 'application/json, text/plain'
  });

  postLogin(data): Observable<LoginModel> {
    return this.http.post<LoginModel>(this.config.login, data, { headers: this.headers });
  }

  postLead(data): Observable<any> {
    return this.http.post<any>(this.config.lead, data, { headers: this.headers });
  }

  getTabCount(endPoint): Observable<any> {
    return this.http.get<any>(this.config.baseUrl + endPoint, { headers: this.headers });
  }

  getDataTableConfig(id: string): Observable<DataTableConfirgurations> {
    return this.cacheHttp.get<DataTableConfirgurations>({ url: this.config.dataTableConfig + id + '/getDatatableConfigurations/', headers: this.headers });
  }

  getDataTableConfigurations(name: string): Observable<any> {
    return this.cacheHttp.get<any>({ url: this.config.dataTableConfig + '/?name=' + name, headers: this.headers });
  }

  getDataTableRows(endPoint, offset, filters, limit) {
    const url = this.config.baseUrl + endPoint + '&length=' + limit + '&start=' + offset + '&' + this.toQueryParams(filters);
    return this.http.get(url, { headers: this.headers });
  }

  getDataTableDownload(endPoint, dataTableID, preference, file_name = "export", format = "csv", filters) {
    const url = `${this.config.baseUrl}${endPoint}?dataTable=${dataTableID}&preference=${preference}&file_name=${file_name}&download_format=${format}&${filters}`;
    return this.http.get(url, { responseType: 'blob' });
  }

  putDatatableReorder(id, data) {
    return this.http.put(this.config.dataTableConfig + id.toString() + '/updateColumnReordering/', data, { headers: this.headers });
  }

  deleteDatatableEndActionsRow(url, id) {
    return this.http.delete(this.config.baseUrl + url + id + '/', { headers: this.headers });
  }

  archiveDatatableEndActionsRow(url, id) {
    return this.http.patch(this.config.baseUrl + url + id + '/to_archive/', { headers: this.headers });
  }

  unArchiveDatatableEndActionsRow(url, id) {
    return this.http.patch(this.config.baseUrl + url + id + '/to_unarchive/', { headers: this.headers });
  }

  bulkArchiveDatatableEndActionsRow(url, ids) {
    return this.http.put(this.config.baseUrl + url, { 'ids': ids }, { headers: this.headers });
  }

  getDatatableColumnSelection(id) {
    return this.cacheHttp.get({ url: this.config.dataTableConfig + id.toString() + '/columnSelection/',  headers: this.headers });
  }

  getFormConfig(formName: string) {
    return this.cacheHttp.get({ url: this.config.formConfiguration + formName + '/?depth=2', headers: this.headers });
  }

  getNotchData(): Observable<Notch> {
    return this.http.get<Notch>(this.config.notchData, { headers: this.headers });
  }

  getLeadCaptionData(id): Observable<any> {
    return this.http.get<any>(this.config.lead + id + '/?depth=1&fields=id,name,brand,object_state,advertiser,leadOptions,deliveredRevenue,leadType,leadStatusWidget,content_type_name,content_type_id,is_user_allowed_to_reattribute,current_user_permission', { headers: this.headers });
  }

  getLineItemCaptionData(id): Observable<any> {
    return this.http.get<any>(this.config.lineItem + id + '/?depth=2&fields=id,name,object_state,lineItemOption,lead,lineitem_type,content_type_name,content_type_id,is_user_allowed_to_reattribute,current_user_permission', { headers: this.headers });
  }

  getLineItemnCountByLeadId(id): Observable<any> {
    return this.http.get<any>(this.config.lineItem + 'count/?lead=' + id, { headers: this.headers });
  }

  getLineItemnCountByLeadIdAndType(id, params): Observable<any> {
    return this.http.get<any>(this.config.lineItem + 'count/?lead=' + id + '&' + params, { headers: this.headers });
  }

  getLeadEditFormData(id): Observable<any> {
    return this.http.get<any>(this.config.lead + id + '.json?component=lead-edit-form&depth=2', { headers: this.headers });
  }

  getGoalDeliveryData(queryString): Observable<GoalStateObject> {
    return this.http.get<GoalStateObject>(this.config.goalDeliveryData + queryString, { headers: this.headers });
  }

  getGoalDeliveryDataById(id): Observable<GoalStateObject> {
    return this.http.get<GoalStateObject>(this.config.goalDetail + id + '/?depth=2&fields=name,id,campaign', { headers: this.headers });
  }

  getgoalMetadata(id): Observable<any> {
    return this.http.get<any>(this.config.goalDetail + id + '/get_meta/', { headers: this.headers });
  }
  
  getAdMetadata(id): Observable<any> {
    return this.http.get<any>(this.config.ad + id + '/get_meta/', { headers:  this.headers });
  }

  getCreatives(id): Observable<any> {
    return this.http.get<any>(this.config.ad + '?depth=1&campaignAdTarget=' + id, { headers: this.headers })
  }

  getGoalStateDataById(id): Observable<GoalStateObject> {
    return this.http.get<GoalStateObject>(this.config.goalDetail + id + '/getGoalStateData/', { headers: this.headers });
  }

  getGoalSummaryData(id): Observable<GoalStateObject> {
    return this.http.get<GoalStateObject>(this.config.goalSummary + id + '/', { headers: this.headers });
  }

  getGoalDetailSummary(id): Observable<any> {
    return this.http.get<any>(this.config.goalDetailSummary + '?campaign_ad_target_id=' + id, { headers: this.headers });
  }

  getGoalSummaryPane(queryString): Observable<GoalStateObject> {
    return this.http.get<GoalStateObject>(this.config.goalSummaryPane + queryString, { headers: this.headers });
  }

  getGoal(url = '', params = {}): Observable<GoalStateObject> {
    return this.http.get<GoalStateObject>(this.config.goalDetail + url + '/?'.concat(this.toQueryParams(params)), { headers: this.headers });
  }

  getCampaignSummary(params = {}): Observable<any> {
    return this.http.get<any>(this.config.campaign + 'getCampaignState/?' + this.toQueryParams(params), { headers: this.headers });
  }

  getCampaign(url = '', params = {}): Observable<any> {
    params = Object.keys(params).length > 0 ? '?'.concat(this.toQueryParams(params)) : '';
    return this.http.get<any>(this.config.campaign + url + params, { headers: this.headers });
  }

  getTypeHeadSearch(searchUrl): Observable<any> {
    return this.http.get<any>(this.config.baseUrl + searchUrl, { headers: this.headers });
  }

  getDatatableFilters(param: any): Observable<any> {
    return this.cacheHttp.get({ url: this.config.dataTableFiltersData + '?fields=id,name,field_config&depth=2&' + this.toQueryParams(param), headers: this.headers });
  }

  getRadioButtonOptions(): Observable<any> {
    return this.cacheHttp.get({ url: this.config.radioButtonOptions, headers: this.headers });
  }

  getCheckboxOptions(name: string): Observable<any> {
    return this.cacheHttp.get({ url: this.config.checkboxOptions + '?uiElement__name=' + name + '&fields=id,name&', headers: this.headers });
  }

  getDropdownOptions(fields: string, element: string) : Observable<any> {
    return this.cacheHttp.get({ url: `${this.config.dropdownOptions}?fields=${fields}&${element}&noPagination=true&ordering=orderingNumber`, headers: this.headers })
  }

  getTabConfiguration(pageName: string): Observable<Tabs> {
    return this.cacheHttp.get<Tabs>({ url: this.config.tabConfiguration + pageName, headers: this.headers });
  }

  getLineItemDetails(id): Observable<LineItemTargetingObject> {
    return this.http.get<LineItemTargetingObject>(this.config.lineItem + id + "/getLineItemTargeting/", { headers: this.headers });
  }

  getLeadLineItemPaneMetadataDetail(id): Observable<any> {
    return this.http.get<any>(this.config.lineItem + id + "/get_meta/", { headers: this.headers });
  }

  getTargetingTabLineItemDetails(id): Observable<LineItemTargetingObject> {
    return this.http.get<LineItemTargetingObject>(this.config.salesxLineItemUrl + id + "/lineItemDetails/", { headers: this.headers });
  }

  getLineItemCore(url): Observable<any> {
    return this.http.get<any>(this.config.lineItem + '?' + url, { headers: this.headers });
  }

  getLineItem(id, fields = ""): Observable<any> {
    return this.http.get<any>(this.config.lineItem + id + "/" + fields, { headers: this.headers });
  }

  getLineItemMetadata(id): Observable<any> {
    return this.http.get<any>(this.config.lineItem + id + "/line_items_pane/", { headers: this.headers });
  }

  getTabMenuList(uiElementName: string): Observable<any> {
    return this.cacheHttp.get({ url: this.config.tabMenu + uiElementName, headers: this.headers });
  }

  getGoalItemActivePresetType(): Observable<any> {
    return this.http.get<any>(this.config.goal + "activeTargetingPreset/", { headers: this.headers });
  }

  getDealType(id=null): Observable<any> {
    return this.http.get<any>(this.config.dealType + (id ? id  + '/': ''), { headers: this.headers });
  }

  getFormGroupConfiguration(name: string): Observable<any> {
    return this.cacheHttp.get({ url: this.config.formGroupConfiguration + "?form__name=" + name, headers: this.headers });
  }

  patchLineItem(id, data) {
    return this.http.patch(this.config.lineItemPatch + id + '/', data, { headers: this.headers });
  }

  postBaseURL(url, data) {
    return this.http.post<any>(this.config.baseUrl + url , data, { headers: this.headers });
  }

  postFormDataBaseURL(url, data) {
    return this.http.post<any>(this.config.baseUrl + url, data, { headers: new HttpHeaders() });
  }

  postMetricsDownload(url, data) {
    let headers = new HttpHeaders({
      'Accept': '*/*',
    });
    return this.http.post(this.config.baseUrl + url, data, { headers, responseType: 'text' });
  }

  patchBaseURL(url, id, data): Observable<any> {
    return this.http.patch<any>(this.config.baseUrl + url + id + '/', data, { headers: this.headers });
  }

  putFormDataBaseURL(url, id, data): Observable<any> {
    return this.http.put<any>(this.config.baseUrl + url + (id ? id  + '/': '') , data, { headers: new HttpHeaders() });
  }

  patchFormDataBaseURL(url: string, id, data): Observable<any> {
    if (url.includes('{id}')) {
      url = url.replace('{id}', id);
    } else {
      url += id;
    }
    return this.http.patch<any>(this.config.baseUrl + url + '/', data, { headers: new HttpHeaders() });
  }

  toQueryParams(options: any) {
    let params = new URLSearchParams();
    for (let key in options) {
      if (options[key] !== undefined && options[key] !== null) {
        params.set(key, options[key]);
      }
    }
    return params.toString();
  }

  getChannelsAdvertiser(): Observable<any> {
    return this.http.get<any>(this.config.channelsAdvertiser, { headers: this.headers });
  }

  getAdDetails(id: number, params: string) : Observable<any> {
    return this.http.get<any>(this.config.ad + id + params, { headers: this.headers })
  }

  getChannelsAgency(): Observable<any> {
    return this.http.get<any>(this.config.channelsAgency, { headers: this.headers });
  }

  getChannelsBrand(): Observable<any> {
    return this.http.get<any>(this.config.channelsBrands, { headers: this.headers });
  }

  getSearchHistory(length): Observable<any> {
    return this.http.get<any>(this.config.searchHistory + '?fields=value,content_type&start=' + length, { headers: this.headers });
  }

  getRateCardElements(params) {
    return this.http.get(this.config.rateCardJourney + params, { headers: this.headers });
  }

  getVPShareElements(params) {
    let promise = new Promise((resolve, reject) => {
      lastValueFrom(this.http.get(this.config.vpShare + params, { headers: this.headers }))
        .then(res => {
          resolve(res)
        })
        .catch(err => {
          reject(err)
        })
    })
    return promise;
  }

  getRateCardValues(id): Observable<any> {
    return this.http.get<any>(this.config.rateCardValues + id + '/journey/', { headers: this.headers });
  }

  createLineItem(data): Observable<any> {
    return this.http.post<any>(this.config.lineItem, data, { headers: this.headers });
  }

  updateLineItem(data, id): Observable<any> {
    return this.http.patch<any>(this.config.lineItem + id + '/', data, { headers: this.headers });
  }

  getLineItemOptions(): Observable<any> {
    return this.http.get<any>(this.config.lineItemOptions, { headers: this.headers })
  }

  getAdvanceSearchFilter(contentType): Observable<any> {
    return this.http.get<any>(this.config.advanceSearchFilters + contentType, { headers: this.headers });
  }

  getActiveSearchModel(): Observable<any> {
    return this.http.get<any>(this.config.activeSearchModel, { headers: this.headers });
  }

  getBaseURL(url): Observable<any> {
    return this.http.get<any>(this.config.baseUrl + url, { headers: this.headers });
  }

  postSearchHistory(data): Observable<any> {
    return this.http.post<any>(this.config.searchHistory, data, { headers: this.headers });
  }

  getChannelsAdvertiserDetailById(id): Observable<any> {
    return this.http.get<any>(this.config.advertiser + id + '/get_oym_revenue/', { headers: this.headers });
  }

  getChannelsAgencyDetailById(id): Observable<any> {
    return this.http.get<any>(this.config.agency + id + '/get_oym_revenue/', { headers: this.headers });
  }

  getChannelsBrandDetailById(id): Observable<any> {
    return this.http.get<any>(this.config.brand + id + '/get_oym_revenue/', { headers: this.headers });
  }

  getChannelsAdvertiserMetaDataById(id, params): Observable<any> {
    return this.http.get<any>(this.config.advertiser + id + '/?' + params, { headers: this.headers });
  }

  getComponentConfig(name: string): Observable<any> {
    return this.cacheHttp.get({ url: this.config.componentConfig + name, headers: this.headers });
  }

  getChannelsMetaData(channel, id, params): Observable<any> {
    return this.http.get<any>(this.config[channel] + id + '/?' + params, { headers: this.headers });
  }

  getChannelsAgencyMetaDataById(id, params): Observable<any> {
    return this.http.get<any>(this.config.agency + id + '/?' + params, { headers: this.headers });
  }

  getChannelsBrandMetaDataById(id, params): Observable<any> {
    return this.http.get<any>(this.config.brand + id + '/?' + params, { headers: this.headers });
  }

  getAdvertiserSummary(id): Observable<any> {
    return this.http.get<any>(this.config.channelsSummaryPane + '?lead__advertiser=' + id, { headers: this.headers });
  }

  getAgencySummary(id): Observable<any> {
    return this.http.get<any>(this.config.channelsSummaryPane + '?lead__agency=' + id, { headers: this.headers });
  }

  getBrandSummary(id): Observable<any> {
    return this.http.get<any>(this.config.channelsSummaryPane + '?lead__brand=' + id, { headers: this.headers });
  }

  getUserProfileDetails(): Observable<any> {
    return this.http.get<any>(this.config.users + 'me/?depth=2&fields=id,username,date_joined,last_login,user_team__name,user_type__name,designation,first_name,last_name,is_superuser,starting_page', { headers: this.headers });
  }

  getUserTeamDetails(id): Observable<any> {
    return this.http.get<any>(this.config.orgUser + `?fields=id,name,team,user&id=${id}`, { headers: this.headers });
  }

  editUserProfile(data): Observable<any> {
    return this.http.put<any>(this.config.users + 'edit_profile/', data, { headers: new HttpHeaders() });
  }

  getGoalTargetingData(id): Observable<any> {
    return this.http.get<any>(this.config.core + '/goal/' + id + '/targeting_details/', { headers: this.headers });
  }

  getAdTargetingData(id): Observable<any> {
    return this.http.get<any>(this.config.ad + id + '/targeting_details/', { headers: this.headers });
  }

  setGoalTargetingData(data, id) {
    return this.http.post(this.config.goal + id + '/create_or_update_targeting/', data, { headers: this.headers });
  }

  getCampaignTargetingData(id): Observable<any> {
    return this.http.get<any>(this.config.core + '/campaign/' + id + '/targeting_details/', { headers: this.headers });
  }

  setCampaignTargetingData(data, id) {
    return this.http.post(this.config.campaign + id + '/create_or_update_targeting/', data, { headers: this.headers });
  }

  patchCampaign(data, id) {
    return this.http.patch(this.config.core + '/campaign/' + id + '/', data, { headers: this.headers });
  }
  
  setAdTargetingData(data, id) {
    return this.http.post(this.config.ad + id + '/create_or_update_targeting/', data, { headers: this.headers });
  }

  postReportDownload(jsonRequest): Observable<any> {
    return this.http.post<any>(this.config.reportsJob + 'generate_report/', jsonRequest, { headers: this.headers });
  }

  getReportsJob(url, params = {}): Observable<any> {
    return this.http.get<any>(this.config.reportsJob + url + '/?' + this.toQueryParams(params), { headers: this.headers });
  }

  putReportsJob(url, jsondata) {
    return this.http.put<any>(this.config.reportsJob + url, jsondata, { headers: this.headers });
  }

  deleteReportsJob(url) {
    return this.http.delete<any>(this.config.reportsJob + url, { headers: this.headers });
  }

  registerFCM(jsondata) {
    return this.http.post(this.config.notificationsDevices, jsondata, { headers: this.headers });
  }

  deleteFCM(id) {
    const params = { 'is_active': false, 'registration_id': id };
    return this.http.post(this.config.notifications + 'changeDeviceStatus/', params, { headers: this.headers });
  }

  putNotification(url = '', jsondata = {}) {
    return this.http.put(this.config.notifications + url, jsondata, { headers: this.headers });
  }

  getNotification(url = '') {
    return this.http.get(this.config.notifications + url, { headers: this.headers });
  }

  getDashboardMetrics(params, filters?: any): Observable<any> {
    return this.http.post<any>(this.config.salesMonthlyMetrics + 'metrics/' + '?line_item__is_deleted=false&' +this.toQueryParams(filters), params, { headers: this.headers })
  }

  getFillRateMetrics(params): Observable<any> {
    return this.http.post<any>(this.config.independentMetrics + 'metrics/', params, { headers: this.headers })
  }

  getFillRateTimestamp(params: string): Observable<any> {
    return this.http.get<any>(this.config.independentMetrics + params, { headers: this.headers })
  }

  getInventoryWidgetMetrics(params): Observable<any> {
    return this.http.post<any>(this.config.dailyMetrics, params, { headers: this.headers })
  }
  uploadOrgLogo(data): Observable<any> {
    return this.http.post<any>(this.config.core + '/org_logo/', data, { headers: new HttpHeaders() });
  }

  getLead(url, params = {}): Observable<any> {
    if (url != '') {
      url = this.config.lead + url + '/?';
    } else {
      url = this.config.lead + '?';
    }
    return this.http.get<any>(url + this.toQueryParams(params), { headers: this.headers });
  }

  getPackage(url, params = {}): Observable<any> {
    if (url != '') {
      url = this.config.package + url + '/?';
    } else {
      url = this.config.package + '?';
    }
    return this.http.get<any>(url + this.toQueryParams(params), { headers: this.headers });
  }

  getTicket(url, params = {}): Observable<any> {
    if (url != '') {
      url = this.config.ticket + url + '/?';
    } else {
      url = this.config.ticket + '?';
    }
    return this.http.get<any>(url + this.toQueryParams(params) + '&depth=1', { headers: this.headers });
  }

  getTicketMetadata(id): Observable<any> {
    return this.http.get<any>(this.config.ticket + id + '/get_meta/', { headers: this.headers });
  }

  getTicketMetrics(params): Observable<any> {
    return this.http.post<any>(this.config.ticket + 'metrics/', params, { headers: this.headers });
  }

  getGoalReconReport(goalId): Observable<any> {
    return this.http.get<any>(this.config.reports + 'reconReport/' + goalId + '/', { headers: this.headers })
  }

  getCampaignReconReport(id: any): Observable<any> {
    return this.http.get<any>(this.config.reports + 'reconReportByCampaign/' + id + '/', { headers: this.headers })
  }

  getTicketTimeline(id): Observable<any> {
    return this.http.get<any>(this.config.ticket + id + '/ticket_timeline/', { headers: this.headers });
  }

  getLeadReconReport(leadId): Observable<any> {
    return this.http.get<any>(this.config.reports + 'reconReportByLead/' + leadId + '/', { headers: this.headers })
  }

  getreconReportHistoryByGoal(params): Observable<any> {
    return this.http.get<any>(this.config.reports + 'reconReportHistory/?' + params, { headers: this.headers })
  }

  getreconReportHistory(params): Observable<any> {
    return this.http.get<any>(this.config.goal + '?' + params + '&fields=id,name,modified_date&ordering=-modified_date', { headers: this.headers })
  }

  getdrillDownTotal(params): Observable<any> {
    return this.http.get<any>(this.config.salesx + '/drillDownTotal/?noPagination=true&' + params, { headers: this.headers })
  }

  setReconReport(goalId, data): Observable<any> {
    return this.http.put<any>(this.config.reports + 'reconReport/' + goalId + '/', data, { headers: this.headers })
  }

  getCurrentUserInfo(): Observable<any> {
    return this.http.get<any>(this.config.core + '/users/currentOrgUser' + '/', { headers: this.headers })
  }

  getJuniorInfo(): Observable<any> {
    return this.http.get<any>(this.config.core + '/salesPerson/getJuniors' + '/', { headers: this.headers })
  }

  getRateCardProperty(rateCardJourneyId: number): Observable<any> {
    return this.http.get<any>(this.config.core + '/property/?rateCardJourney=' + rateCardJourneyId, { headers: this.headers })
  }

  getSalesPersonMetricData(): Observable<any> {
    return this.http.get<any>(this.config.salesMonthlyMetrics + '?ordering=-modified_date&start=1&length=1&fields=id,modified_date', { headers: this.headers })
  }

  getBillableMetric(): Observable<any> {
    return this.http.get<any>(this.config.core + '/billableMetric/?fields=id,name&start=0', { headers: this.headers })
  }

  getGoalListByLead(id, fields): Observable<any> {
    return this.http.get<any>(this.config.goal + '?fields=id,name,revenue,modified_date,isReconciled&campaign__lead=' + id + '&' + fields, { headers: this.headers })
  }

  getGoalListByCamapign(id, fields): Observable<any> {
    return this.http.get<any>(this.config.goal + '?fields=id,name,revenue,modified_date,isReconciled&campaign=' + id + '&' + fields, { headers: this.headers })
  }

  postGenericAttachments(data): Observable<any> {
    return this.http.post(this.config.genericAttachments, data, { headers: new HttpHeaders() });
  }

  postSalesMonthlyMetric(data) {
    return this.http.post<any>(this.config.salesMonthlyMetrics + 'metrics/', data, { headers: this.headers });
  }

  getProgrammaticMetrics(params, metic, limit): Observable<any> {
    return this.http.get<any>(this.config.core + '/programmatic_delivery_data/?depth=1&partner__is_active=true&length=' + limit + '&fields=date,partner__name,partner__id,' + metic + '&ordering=date&' + params, { headers: this.headers });
  }

  getProgrammaticSalesMetrics(params): Observable<any> {
    return this.http.post<any>(this.config.core + '/programmatic_delivery_data/metrics/?partner__is_active=true&', params, { headers: this.headers });
  }

  getProgrammaticPartners(): Observable<any> {
    return this.http.get<any>(this.config.adservers + '/programmatic_template_partner/?fields=id,name', { headers: this.headers });
  }

  getProgrammaticDeliveryDataMetrics(params, filters = {}): Observable<any> {
    return this.http.post<any>(this.config.core + '/programmatic_delivery_data/metrics/' + '?partner__is_active=true&' + this.toQueryParams(filters), params, { headers: this.headers });
  }

  getProgrammaticDeliveryDataMetricsCSV(params, filters = {}): Observable<any> {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json; charset=utf-8',
      'Accept': '*/*'
    });
    return this.http.post<any>(this.config.core + '/programmatic_delivery_data/metrics/' + '?partner__is_active=true&' + this.toQueryParams(filters), params, { headers: headers, responseType: 'blob' as 'json' });
  }

  postBaseUrlCSV(url, data): Observable<any> {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json; charset=utf-8',
      'Accept': '*/*'
    });
    return this.http.post<any>(this.config.baseUrl + url , data, { headers: headers, responseType: 'blob' as 'json' });
  }

  getProgrammaticDeliveryDataMetricsForDataTable(params, offset, filters, limit): Observable<any> {
    return this.http.post<any>(this.config.core + '/programmatic_delivery_data/metrics/?partner__is_active=true&partner__is_active=true&formatCurrency=false&' + 'length=' + limit + '&start=' + offset + '&' + this.toQueryParams(filters), params, { headers: this.headers });
  }

  getLIneItemsByLeadId(id, fields) {
    return this.http.get<any>(this.config.lineItem + '?lead=' + id + '&' + fields, { headers: this.headers });
  }

  getApprovalByLead(leadId) {
    return this.http.get<any>(this.config.lead + leadId + '/?fields=id,approvals_dict', { headers: this.headers });
  }

  getApprovalStatusByLead(leadId) {
    return this.http.get<any>(this.config.lead + leadId + '/approval_status/', { headers: this.headers });
  }

  setApprovalStatus(leadId, data) {
    return this.http.put<any>(this.config.lead + leadId + '/update_approver/', data, { headers: this.headers });
  }

  getDocumentsArray(url, id) {
    return this.http.get<any>(this.config.baseUrl + url + id, { headers: this.headers });
  }

  getDocumentsArraySupporting(url, id) {
    return this.http.get<any>(this.config.baseUrl + url + id + '&fields=id,name,document,documentName,created_date,source__name', { headers: this.headers });
  }

  uploadDocuments(url, params) {
    return this.http.post<any>(this.config.baseUrl + url, params, { headers: new HttpHeaders() });
  }

  getAssociationsCount(model, name) {
    return this.http.get<any>(this.config.core + '/' + model + '/count/?name=' + name, { headers: this.headers });
  }
  
  uploadChannelsDocuments(url, id, params) {
    return this.http.post<any>(this.config.baseUrl + url + id + '/upload_document/', params, { headers: new HttpHeaders() });
  }

  submitApprovalForLead(leadId, data) {
    return this.http.post<any>(this.config.core + '/lead/' + leadId + '/submit_for_approvals/', data, { headers: this.headers });
  }

  getWeekDays(): Observable<any> {
    return this.cacheHttp.get<any>({ url: this.config.weekDays });
  }
  
  deleteLeadRODoc(id) {
    return this.http.post<any>(this.config.salesx + '/leadRoDoc/' + id + '/archiveLeadRoDoc/', {}, { headers: new HttpHeaders(), responseType: 'text' as 'json' });
  }

  deleteLeadDealGridDoc(id) {
    return this.http.delete<any>(this.config.salesx + '/leadDealGridDoc/' + id + '/');
  }

  deleteLeadSupportingDoc(id) {
    return this.http.delete<any>(this.config.salesx + '/leadSupportDoc/' + id + '/');
  }

  updateLeadDocuments(url, id, params) {
    return this.http.patch<any>(this.config.baseUrl + url + id + '/', params, { headers: new HttpHeaders() });
  }

  getLeadROSupportDoc(id): Observable<any> {
    return this.http.get(this.config.core + '/leadRoSupportDoc/?ro__in=' + id + '&', { headers: new HttpHeaders() });
  }

  updateLeadROSupportDoc(data): Observable<any> {
    return this.http.post(this.config.core + '/leadRoSupportDoc/', data, { headers: new HttpHeaders() });
  }

  deleteLeadROSupportDoc(id) {
    return this.http.delete<any>(this.config.core + '/leadRoSupportDoc/' + id + '/');
  }

  getGoalsCountByCampaign(id) {
    return this.http.get<any>(this.config.core + '/goal/count/?campaign=' + id, { headers: this.headers });
  }

  pushCampaignORProposalToAdServer(context, id, adServer_ids) {
    if (context == 'campaign') {
      return this.http.get<any>(this.config.core + `/${context}/` + id + '/pushToAdServer/?adserver_ids=' + adServer_ids, { headers: this.headers });
    } else {
      return this.http.get<any>(this.config.core + `/${context}/` + id + '/push_to_adservers/?adserver_ids=' + adServer_ids, { headers: this.headers });
    }
  }

  getCampaignORProposalPushStatus(context, campaignId) {
    let detailRoute = '/getCampaignPushStatus/';
    if (context === 'proposal') {
      detailRoute = '/get_proposal_push_status/';
    }
    return this.http.get<any>(this.config.core + `/${context}/` + campaignId + detailRoute, { headers: this.headers });
  }

  uploadBulkGoalExcel(data) {
    return this.http.post<any>(this.config.goal + 'bulk_upload_preview/', data, { headers: new HttpHeaders() });
  }

  deleteTicketDoc(id) {
    return this.http.delete<any>(this.config.core + '/ticketAttachments/' + id + '/');
  }

  getFormGroupConfigurationByFormNameAndId(name, id?: any): Observable<any> {
    return this.cacheHttp.get<any>({ url: this.config.formGroupConfiguration + "?form__name=" + name + '&form=' + id, headers: this.headers });
  }

  uploadBulkPreviewExcel(type, data) {
    return this.http.post<any>(this.config.core + '/' + type + '/bulk_upload_preview/', data, { headers: new HttpHeaders() });
  }

  updateGenericDocs(id,data) {
    return this.http.patch<any>(this.config.core + '/genericAttachments/' + id + '/', data, {headers: new HttpHeaders()});
  }

  notifyTeam(data) {
    return this.http.post<any>(this.config.core + '/ticket/createTicketAndNotifyTeams/', data, { headers: new HttpHeaders() });
  }

  initiateVerification(data) {
    return this.http.post<any>(this.config.advertiser + 'triggerMailToFssTeam/', data, { headers: this.headers });
  }

  pushToPTP(data) {
    return this.http.post<any>(this.config.lead + 'push_brief_to_ptp/', data, { headers: new HttpHeaders() });
  }

  getBulkOperationTemplate(id, params = {}) {
    return this.http.get(this.config.lead + id.toString() + '/download_bulk_upload_template/?'.concat(this.toQueryParams(params)), { responseType: 'blob' });
  }

  getAllGenericDocs(url, id) {
    return this.http.get<any>(this.config.baseUrl + url + id + '/documents/?depth=1', { headers: new HttpHeaders() });
  }

  uploadGenericDocs(url, id, data) {
    return this.http.post<any>(this.config.baseUrl + url + id + '/upload_document/', data, { headers: new HttpHeaders() });
  }

  deleteGenericDoc(id) {
    return this.http.delete<any>(this.config.core + '/genericAttachments/' + id + '/');
  }

  deleteScreenshotDoc(id) {
    return this.http.delete<any>(this.config.core + '/screenshot/' + id + '/');
  }

  updateDocuments(url, id, params) {
    return this.http.patch<any>(this.config.baseUrl + url + id + '/', params, { headers: new HttpHeaders() });
  }

  getProposal(url, params) {
    return this.http.get<any>(this.config.proposal + url + (url && !url.endsWith('/') ? "/?" : '?') + this.toQueryParams(params), { headers: this.headers });   
  }

  getConstants() {
    return this.http.get<any>(this.config.core + '/constants/', { headers: this.headers });
  }

  getProposalLineItem(url, params) {
    return this.http.get<any>(this.config.proposalLineItem + url +  (url && !url.endsWith('/') ? "/?" : '?') + this.toQueryParams(params), { headers: this.headers });   
  }

  postProposalLineItemTargeting(id, data) {
    return this.http.post<any>(this.config.proposalLineItem + id.toString() + '/create_or_update_targeting/', data, { headers: this.headers });
  }
    
  notifyMSIteam(data) {
    return this.http.post<any>(this.config.core + '/ticket/createTicketAndNotifyMSITeam/', data, {headers: new HttpHeaders()});
  }

  updateChannelsDocuments(url, id, params) {
    return this.http.patch<any>(this.config.baseUrl + url + id + '/upload_document/', params, { headers: new HttpHeaders() });
  }
  
  postRequestRestPassword(data) {
    return this.http.post(this.config.requestResetPassword, data, {headers: new HttpHeaders()});
  }

  postRestPassword(data) {
    return this.http.post(this.config.submitResetPasswordKey, data, {headers: new HttpHeaders()});
  }

  getListPieWidgetData(url): Observable<any> {
    return this.http.get<any>(this.config.baseUrl + url, { headers: this.headers });
  }

  getSalesPersonId(userId: string) {
    return this.http.get<any>(this.config.baseUrl + 'core/salesPerson/?fields=id,name&user=' + userId, { headers: this.headers });
  }

  generateLeadIONumber(leadId: string) {
    return this.http.get<any>(this.config.lead + leadId + '/generate_lead_io_number/', { headers: new HttpHeaders() });
  }

  generateCampaignIONumber(campaignId: string) {
    return this.http.get<any>(this.config.campaign + campaignId + '/generate_campaign_io_number/', { headers: new HttpHeaders() });
  }
  
  getConfiguration(params: string): Observable<ConfigurationModel[]> {
    return this.cacheHttp.get({ url: this.config.configuration + params, headers: this.headers });
  }
  
  getLeadApprovalStatus(id,fields) {
    return this.http.get<any>(this.config.lead + id + '/?' + fields, { headers: new HttpHeaders() });
  }

  revokeLeadApprovals(id) {
    return this.http.post<any>(this.config.lead + id + '/revoke_all_approvals/', {}, { headers: new HttpHeaders() });
  }
  
  getListPieWidgetDataNext(url: string) {
    return this.http.get(url, { headers: this.headers });
  }
  
  deleteBaseUrl(url: string, id: string): Observable<any> {
    return this.http.delete<any>(this.config.baseUrl + url + id + '/',{ headers: this.headers });
  }

  registerDevice(data) {
    return this.http.post<any>(this.config.pushNotification + 'register/', data, { headers: this.headers })
  }
  
  deregisterDevice(data) {
    return this.http.post<any>(this.config.pushNotification + 'deregister/', data, { headers: this.headers })
  }

  getPushStatus(context, id) {
    let detailRoute = '/getPushStatus/';
    return this.http.get<any>(this.config.core + `/${context}/` + id + detailRoute, { headers: this.headers });
  }
  
  getWidgetTabConfigurations(name) {
    return this.cacheHttp.get<any>({ url: this.config.widgetTabConfig + '?name=' + name , headers: this.headers });
  }

  getObjectStateCount(url,key) {
    return this.http.get<any>(this.config.gethost() + 'core/' + url + '/count/?object_state__key=' + key , { headers: this.headers });
  }

  getWidgetCount(url) {
    return this.http.get<any>(this.config.gethost() + url  , { headers: this.headers });
  }

  getCountOnDateRange(url,key) {
    return this.http.get<any>(this.config.gethost() + 'core/' + url + '/count/?created_date__date=' + key , { headers: this.headers });
  }

  getGlobalPushHistory(fields) {
    return this.http.get<any>(this.config.bigbrother + 'jobTracker/global_push_history/?' + fields , { headers: this.headers });
  }

  getContextualPushHistory(fields) {
    return this.http.get<any>(this.config.bigbrother + 'jobTracker/contextual_push_history/?' + fields , { headers: this.headers });
  }

  addGenericComment(data: any) {
    return this.http.post<any>(this.config.genericComments, data, { headers: this.headers });
  }
  getSimulationData(data) {
    return this.http.get<any>(this.config.voodoo + 'forecasting/?id=' + data + '&depth=2&', { headers: this.headers });
  }

  createSimulation(data) {
    return this.http.post<any>(this.config.voodoo + 'forecasting/', data, { headers: this.headers });
  }

  getSimulationMetricData(params) {
    return this.http.post<any>(this.config.voodoo + 'forecasting/metrics/', params, { headers: this.headers });
  }

  getSimulationMetricDataForDownload(params) {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json; charset=utf-8',
      'Accept': '*/*'
    });
    return this.http.post<any>(this.config.baseUrl + 'inventory_forecasting/forecasting/metrics/', params, { headers, responseType: 'blob' as 'json' });
  }

  setSimulationForecastTargeting(id, params) {
    return this.http.post<any>(this.config.voodoo + 'forecasting/' + id + '/get_forecast/', params, { headers: this.headers });
  }

  getSimulationForecastTargeting(id) {
    return this.http.post<any>(this.config.voodoo + 'forecasting/' + id + '/get_forecasts/', { headers: this.headers });
  }

  getForecastingDimension(fields) {
    return this.http.get<any>(this.config.voodoo + 'forecastingDimensions/?' + fields , { headers: this.headers });
  }
  
  getAdServer(fields) {
    return this.http.get<any>(this.config.core + '/adServer/?' + fields , { headers: this.headers });
  }

  deleteComment(id: string) {
    return this.http.delete(this.config.genericComments + id + '/', { headers: this.headers });
  }
  
  lineItemMergeAPI(lineItemId, params = {}) {
    return this.http.get<any>(this.config.lineItem + lineItemId.toString() + '/mergeTargeting/?' + this.toQueryParams(params) , { headers: this.headers });
  }

  deleteCreative(id): Observable<any> {
    return this.http.delete<any>(this.config.creatives + id + '/',{ headers: this.headers });
  }

  getCreative(url, params = {}): Observable<any> {
    if (url != '') {
      url = this.config.creatives + url + '/?';
    } else {
      url = this.config.creatives + '?';
    }
    return this.http.get<any>(url + this.toQueryParams(params) + '&depth=2', { headers: this.headers });
  }

  getCreativeTypes(): Observable<any> {
    return this.http.get<any>(this.config.creativeTypes, { headers: this.headers });
  }

  getCreativeAsset(id): Observable<any> {
    return this.http.get<any>(this.config.creativeAsset + id + '/', { headers: new HttpHeaders() })
  }

  createCreativeTracker(data): Observable<any> {
    return this.http.post<any>(this.config.creativeTracker, data, { headers: this.headers });
  }

  patchCreativeTracker(data, id): Observable<any> {
    return this.http.patch<any>(this.config.creativeTracker + id + '/', data, { headers: this.headers });
  }

  getLineItemAttributions(id): Observable<any> {
    return this.http.get<any>(this.config.core + '/lead/get_line_item_attribution_org_details/?'+ id, { headers: new HttpHeaders() })
  }
  
  setDefaultOrg(data): Observable<any> { 
    return this.http.post<any>(this.config.core +'/org_user/update_default_org_for_attribution/', data, { headers: new HttpHeaders() });
  }
  
  setCustomOrg(data): Observable<any> { 
    return this.http.post<any>(this.config.core +'/org_user/update_custom_org_for_attribution/', data, { headers: new HttpHeaders() });
  }

  autoCreateTicket(data): Observable<any> {
    return this.http.post<any>(this.config.core + '/ticket/autocreate/', data, { headers: this.headers });
  }

  getMetaData(entityUrl, id, params): Observable<any> {
    return this.http.get<any>(this.config.baseUrl + entityUrl + id + params, { headers: new HttpHeaders() });
  }

  getPTPAccessToken(params): Observable<any> {
    return this.http.post<any>(this.config.adservers + 'impersonate_api_ptp/', params, { headers: this.headers });
  }

  getPTPFlowPlanLinks(params): Observable<any> {
    return this.http.post<any>(this.config.adservers + 'generate_ptp_flow_plan_urls/', params, { headers: this.headers });
  }

  cancelSimulationForecast(id) {
    return this.http.post<any>(this.config.voodoo + 'forecasting/' + id + '/cancel_forecast/', { headers: this.headers });
  }

  datatableToggleAPI(url: string, params: any) {
    return this.http.patch<any>(this.config.gethost() + url, params, { headers: this.headers });
  }
  
  getNewsFeeds(clientName: string){
    return this.http.get<any>(this.config.newsFeed + clientName);
  }

  getSupportingDocsForRODoc(id) {
    return this.http.get<any>(`${this.config.genericAttachments}?content_type_name=Generic attachments&object_id__in=${id}`, { headers: this.headers });
  }

  getRoAndSupportDocs(id) {
    return this.http.get(`${this.config.core}/leadRoDoc/${id}/getLeadRoDocsArchive/`, { responseType: 'blob', observe: 'response', headers: this.headers });
  }

  replaceRoDoc(id, data) {
    return this.http.patch<any>(`${this.config.core}/leadRoDoc/${id}/`, data, { headers: new HttpHeaders() });
  }

  replaceSupportingDoc(id, data) {
    return this.http.patch<any>(`${this.config.salesx}/leadSupportDoc/${id}/`, data, { headers: new HttpHeaders() });
  }

  replaceLeadDealGridDoc(id, data) {
    return this.http.patch<any>(`${this.config.salesx}/leadDealGridDoc/${id}/`, data, { headers: new HttpHeaders() });
  }

  getRoLineItemGroupingData(type, params) {
    return this.http.get<any>(`${this.config.core}/lead/${type}/?${params}`, { headers:  new HttpHeaders() });
  }
  
  getNotificationsByContent(params): Observable<any> {
    return this.http.get<any>(this.config.pushNotification + 'message/?' + params, { headers: this.headers });
  }

  markNotificationAsRead(id, params): Observable<any> {
    return this.http.patch<any>(this.config.pushNotification + 'message/' + id + '/', params, { headers: this.headers });
  }

  markAllNotificationAsRead(params): Observable<any> {
    return this.http.post<any>(this.config.pushNotification + 'message/' + 'mark_all_as_read/', params, { headers: this.headers });
  }

  getNotificationsCount(params): Observable<any> {
    return this.http.get<any>(this.config.pushNotification + 'message/count/?use_cache=false&&is_read=false&' + params, { headers: this.headers });
  }

  getPauseOrDNDNotification(params): Observable<any> {
    return this.http.get<any>(this.config.pushNotification + 'preference/?fields=preference,type,user&' + params, { headers: this.headers });
  }

  setPauseOrDNDNotification(data): Observable<any> {
    return this.http.post<any>(this.config.pushNotification +  'preference/create_or_update/', data, { headers: this.headers });
  }

  getUserPreference(params: string): Observable<any> {
    return this.http.get<any>(this.config.userPreference + params, { headers: this.headers });
  }

  postUserPreference(data: any): Observable<any> {
    return this.http.post<any>(this.config.userPreference, data, { headers: this.headers });
  }

  getLandingPages(): Observable<any> {
    return this.http.get<any>(this.config.landingPages, { headers: this.headers });
  }
}
