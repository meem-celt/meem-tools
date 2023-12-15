import { Injectable } from '@angular/core';
import { lastValueFrom, Observable } from 'rxjs';
import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { AppConfig } from '../app.config';

import { LoginModel } from '../_models/login';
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

  logout(): Observable<any> {
    return this.http.delete<any>(this.config.logout, { headers: this.headers });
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

  datatableDownload(url: string, data?: any) {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json; charset=utf-8',
      'Accept': '*/*'
    });
    if (data) {
      return this.http.post(this.config.baseUrl + url, data, { headers: headers, responseType: 'blob' });
    } else {
      return this.http.get(this.config.baseUrl + url, { headers: headers, responseType: 'blob' });
    }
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

  getLineItemnCountByLeadId(id): Observable<any> {
    return this.http.get<any>(this.config.lineItem + 'count/?lead=' + id, { headers: this.headers });
  }

  getLineItemnCountByLeadIdAndType(id, params): Observable<any> {
    return this.http.get<any>(this.config.lineItem + 'count/?lead=' + id + '&' + params, { headers: this.headers });
  }

  getCreatives(id): Observable<any> {
    return this.http.get<any>(this.config.ad + '?depth=1&campaignAdTarget=' + id, { headers: this.headers })
  }

  getGoalStateDataById(id): Observable<GoalStateObject> {
    return this.http.get<GoalStateObject>(this.config.goalDetail + id + '/getGoalStateData/', { headers: this.headers });
  }

  getGoal(url = '', params = {}): Observable<GoalStateObject> {
    return this.http.get<GoalStateObject>(this.config.goalDetail + url + '/?'.concat(this.toQueryParams(params)), { headers: this.headers });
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

  getDropdownOptions(fields: string, element: string) : Observable<any> {
    return this.cacheHttp.get({ url: `${this.config.dropdownOptions}?fields=${fields}&${element}&noPagination=true&ordering=orderingNumber`, headers: this.headers })
  }

  getTabConfiguration(pageName: string): Observable<Tabs> {
    return this.cacheHttp.get<Tabs>({ url: this.config.tabConfiguration + pageName, headers: this.headers });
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

  getTabMenuList(uiElementName: string): Observable<any> {
    return this.cacheHttp.get({ url: this.config.tabMenu + uiElementName, headers: this.headers });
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

  getActiveSearchModel(): Observable<any> {
    return this.http.get<any>(this.config.activeSearchModel, { headers: this.headers });
  }

  getBaseURL(url): Observable<any> {
    if (url.includes('cosmetix') && !url.includes('configUpdated')) {
      return this.cacheHttp.get<any>({ url: this.config.baseUrl + url });
    } else {
      return this.http.get<any>(this.config.baseUrl + url, { headers: this.headers });
    }
  }

  postSearchHistory(data): Observable<any> {
    return this.http.post<any>(this.config.searchHistory, data, { headers: this.headers });
  }

  getUserProfileDetails(): Observable<any> {
    return this.http.get<any>(this.config.users + 'me/?depth=2&fields=id,username,email,date_joined,last_login,user_team__name,user_type__name,designation,first_name,last_name,is_superuser,landing_page,display_picture', { headers: this.headers });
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

  setGoalTargetingData(data, id) {
    return this.http.post(this.config.goal + id + '/create_or_update_targeting/', data, { headers: this.headers });
  }

  getCampaignTargetingData(id): Observable<any> {
    return this.http.get<any>(this.config.core + '/campaign/' + id + '/targeting_details/', { headers: this.headers });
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

  getTicket(url, params = {}): Observable<any> {
    if (url != '') {
      url = this.config.ticket + url + '/?';
    } else {
      url = this.config.ticket + '?';
    }
    return this.http.get<any>(url + this.toQueryParams(params) + '&depth=1', { headers: this.headers });
  }

  getGoalReconReport(goalId): Observable<any> {
    return this.http.get<any>(this.config.reports + 'reconReport/' + goalId + '/', { headers: this.headers })
  }

  getCampaignReconReport(id: any): Observable<any> {
    return this.http.get<any>(this.config.reports + 'reconReportByCampaign/' + id + '/', { headers: this.headers })
  }

  getTicketTimeline(id): Observable<any> {
    return this.http.get<any>(this.config.ticketTimeline + `${id}&change_reason__in=Created,Updated,Deleted,ticket_sla_breached&diff_changes=assignees,expected_due_date,ticket_sla_breached&fields=diff,change_reason,modified_date,username`, { headers: this.headers });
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

  postSalesMonthlyMetric(data) {
    return this.http.post<any>(this.config.salesMonthlyMetrics + 'metrics/', data, { headers: this.headers });
  }

  getProgrammaticPartners(): Observable<any> {
    return this.http.get<any>(this.config.adservers + '/programmatic_template_partner/?fields=id,name&noPagination=true&is_active=true&', { headers: this.headers });
  }

  getProgrammaticDeliveryDataMetrics(params, filters = {}): Observable<any> {
    return this.http.post<any>(this.config.core + '/programmatic_delivery_data/metrics/' + '?partner__is_active=true&' + this.toQueryParams(filters), params, { headers: this.headers });
  }

  getProgrammaticDeliveryDataMetricsForDataTable(params: any): Observable<any> {
    return this.http.post<any>(this.config.core + '/programmatic_delivery_data/metrics/?partner__is_active=true&formatCurrency=false', params, { headers: this.headers });
  }

  getLIneItemsByLeadId(id, fields) {
    return this.http.get<any>(this.config.lineItem + '?lead=' + id + '&' + fields, { headers: this.headers });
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
    return this.http.delete<any>(this.config.core + '/leadRoDoc/' + id + '/', { headers: new HttpHeaders(), responseType: 'text' as 'json' });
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

  postProposalLineItemTargeting(id, data) {
    return this.http.post<any>(this.config.proposalLineItem + id.toString() + '/create_or_update_targeting/', data, { headers: this.headers });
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
  
  getConfiguration(params: string): Observable<ConfigurationModel[]> {
    return this.cacheHttp.get({ url: this.config.configuration + params, headers: this.headers });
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

  setSimulationForecastTargeting(id, params) {
    return this.http.post<any>(this.config.voodoo + 'forecasting/' + id + '/get_forecast/', params, { headers: this.headers });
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

  getBase(url: string): Observable<any> {
    return this.http.get<any>(url, { headers: this.headers });
  }

  getFileFromApi(url: string): Observable<HttpResponse<Blob>> {
    return this.http.get<Blob>(url, { observe: 'response', responseType: 'blob' as 'json'});
  }

  getVoiroTargetingByAdServer(id) {
    return this.http.get<any>(this.config.targetingApp + 'genericTargeting/?goal_id=' + id, { headers: this.headers });
  }

  deleteBaseUrlWithParams(url, params) {
    // Do not remove.API is called based on configs
    return this.http.delete(this.config.baseUrl + url + '/', { headers: this.headers, body : params });
  }
}
