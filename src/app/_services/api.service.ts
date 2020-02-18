import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { URLSearchParams } from '@angular/http'
import { AppConfig } from '../app.config';

import { TodaySummary } from '../core-module/lead-summary/today/todaySummary';
import { Info } from '../core-module/lead-summary/info/info';
import { LoginModel } from '../login/login';
import { Notch } from '../top-header/notch/notch';
import { GoalStateObject } from '../core-module/lead-detail/delivery-status/delivery-status';
import { DataTableConfirgurations } from '../shared-module/datatable/_models/datatable.model';
import { Tabs } from '../shared-module/_model/tab.model';


@Injectable({
  providedIn: 'root'
})
export class ApiService {

  constructor(private http: HttpClient, private config: AppConfig) { }

    private headers = new HttpHeaders({
        'Content-Type' : 'application/json; charset=utf-8',
        Accept : 'application/json, text/plain'
    });

    postLogin(data): Observable<LoginModel> {
      return this.http.post<LoginModel>(this.config.login, data, {headers: this.headers});
    }

    getTodaySection(): Observable<TodaySummary> {
      return this.http.get<TodaySummary>(this.config.todaySection, {headers: this.headers});
    }

    getSummaryInfo(): Observable<Info> {
      return this.http.get<Info>(this.config.summaryInfo, {headers: this.headers});
    }

    getDataTableConfig(id):Observable<DataTableConfirgurations> {
      return this.http.get<DataTableConfirgurations>(this.config.dataTableConfig + id.toString() + '/getDatatableConfigurations/', {headers: this.headers});
    }

    getDataTableRows(endPoint, offset, filters, limit) {
      let params = new URLSearchParams();
      for (let key in filters) {
        params.set(key, filters[key]);
      }
      const url = this.config.baseUrl + endPoint + '&length=' + limit + '&start=' + offset + '&' + params.toString();
      return this.http.get(url, {headers: this.headers});
    }

    getDataTableDownload(endPoint, dataTableID, preference, file_name="export", format="csv") {
      const url = `${this.config.baseUrl}${endPoint}?dataTable=${dataTableID}&preference=${preference}&file_name=${file_name}&download_format=${format}`;
      return this.http.get(url, {responseType: 'blob'});
    }

    putDatatableReorder(id, data) {
      return this.http.put(this.config.dataTableConfig + id.toString() + '/updateColumnReordering/', data, {headers: this.headers});
    }

    deleteDatatableEndActionsRow(url, id) {
      return this.http.delete(this.config.baseUrl + url + id + '/' , {headers: this.headers});
    }

    archiveDatatableEndActionsRow(url, id) {
      return this.http.patch(this.config.baseUrl + url + id + '/to_archive/' , {headers: this.headers});
    }

    getDatatableColumnSelection(id) {
      return this.http.get(this.config.dataTableConfig + id.toString() + '/columnSelection/', {headers: this.headers});
    }

    getFormConfig(formName) {
      return this.http.get(this.config.formConfiguration + formName + '/?depth=2', {headers: this.headers});
    }
    getNotchData(): Observable<Notch> {
      return this.http.get<Notch>(this.config.notchData, {headers: this.headers});
    }
    getLeadMetadata(id): Observable<any> {
      return this.http.get<any>(this.config.leadMetadata + id + '.json?component=lead-metadata&depth=2', {headers: this.headers});
    }
    getLeadCaptionData(id): Observable<any> {
      return this.http.get<any>(this.config.leadMetadata + id + '.json?component=lead-caption&depth=2', {headers: this.headers});
    }

    getGoalDeliveryData(): Observable<GoalStateObject> {
      return this.http.get<GoalStateObject>(this.config.goalDeliveryData, {headers: this.headers});
    }
    getGoalSummaryPane(): Observable<GoalStateObject> {
      return this.http.get<GoalStateObject>(this.config.goalSummaryPane, {headers: this.headers});
    }

    getTypeHeadSearch(searchUrl): Observable<any> {
      return this.http.get<any>(this.config.baseUrl + searchUrl, {headers: this.headers});
    }
    getDatatableFilters(id): Observable<any> {
      return this.http.get<any>(this.config.dataTableFiltersData + '?fields=id,name,field_config&depth=2&dataTables=' + id, {headers: this.headers});
    }

    getTabConfiguration(pageName): Observable<Tabs> {
      return this.http.get<Tabs>(this.config.tabConfiguration + pageName, {headers: this.headers});
    }
}
