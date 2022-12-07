import { Component, Input, Output, EventEmitter, OnChanges, OnInit, OnDestroy, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, Observable, Subscription } from 'rxjs';
import { format } from 'date-fns/esm';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { environment } from 'src/environments/environment';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'dashboard-table-chart',
  templateUrl: './table-chart.component.html',
  styleUrls: ['./table-chart.component.scss']
})
export class TableChartComponent implements OnChanges, OnInit, OnDestroy {
  @Output() searchable = new EventEmitter<any>();
  @Output() downloadable = new EventEmitter<any>();
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() subFilter: any;
  @Input() params: any;
  @Input() paramsChanged: number;
  @Input() filtersMixpanel: any;
  @Input() expanded: boolean;
  @Input() download: number;
  @Input() searchValue: string;
  @Input() datatableConfig: any;
  @Input() tableValue: any;
  @Input() multi = false;
  @Input() recheck: number;
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  height: number;
  dataSubscription: Subscription;
  columns: any[];
  rowAction: any;
  searchFields: string[];
  columnsLength: number;
  rightClickData: any;
  timely: string;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(
    private apiService: ApiService, 
    private utilService: UtilsService,
    private mixpanelService: MixpanelService, 
    private cdr: ChangeDetectorRef,
    private router: Router,
    private dataShare: DataShareService,
    private formUtilService: FormUtilService,
    private pageConfig: PageComponentActionsService,
    private service: ApiService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.expanded) {
      this.expanded = changes.expanded.currentValue;
      this.height = ((this.expanded ? 7 : this.cardData.height) * 108) - 20 - 100;
      this.height -= this.cardData?.chart_meta?.message ? 50 : 0;
      this.height -= this.multi ? 75 : 0;
      this.height -= this.cardData?.sub_filter_form && this.cardData.chart_meta?.formBottom ? 50 : 0;
      if (!changes.expanded.firstChange) {
        this.getColumnsLength();
        this.resultArrived = false;
        this.resultsArrivedEvent.emit(false);
        setTimeout(() => {
          this.resultArrived = true;
          this.resultsArrivedEvent.emit(true);
          this.cdr.detectChanges();
        }, 250);
      }
    }
    if (changes.paramsChanged && this.params.report_parameters) {
      this.tableValue = [];
      this.getDataTableConfigurations(true);
    }
    if (changes.download && !changes.download.firstChange) {
      this.downloadFile();
    }
    if (changes.datatableConfig?.currentValue) {
      this.resultArrived = true;
      this.resultEmpty = false;
      this.columns = this.datatableConfig.columns;
      this.rowAction = this.datatableConfig?.rowAction;
      this.searchFields = this.datatableConfig?.meta?.searchFields;
      this.getColumnsLength();
      this.cdr.detectChanges();
    }
  }

  ngOnInit(): void {
    this.getDataTableConfigurations();
  }

  getDataTableConfigurations(getData = false) {
    let datatable = this.cardData.chart_meta?.datatable;
    if (datatable) {
      if (!getData || this.subFilter?.dimension) {
        if (this.subFilter?.dimension) {
          datatable = this.subFilter.dimension.label + ' - ' + datatable;
        }
        this.apiService.getDataTableConfigurations(datatable).subscribe(result => {
          if (result.results[0]) {
            this.datatableConfig = result.results[0];
            this.columns = this.datatableConfig.columns.sort((a: any, b: any) => a.orderingNumber >= b.orderingNumber ? 1 : -1);
            this.rowAction = this.datatableConfig?.rowAction;
            this.searchFields = this.datatableConfig?.meta?.searchFields;
            this.downloadable.emit(!!this.datatableConfig.meta?.downloadFields);
            this.searchable.emit(!!this.datatableConfig.meta?.searchFields);
            this.getColumnsLength();
            this.cdr.detectChanges();
            if (getData) {
              this.getData();
            }
          }
        });
      } else if (getData) {
        this.getData();
      }
    }
  }

  getData() {
    if (this.subFilter?.dimension && this.cardData.chart_meta?.extraParams) {
      let extraParams = this.subFilter.dimension.value.split('__')[0] + '__' + this.cardData.chart_meta.extraParams;
      if (!this.params.report_parameters.dimensions.includes(extraParams)) {
        this.params.report_parameters.dimensions.push(extraParams);
      }
    }
    this.resultArrived = false;
    this.resultsArrivedEvent.emit(false);
    this.startTime = new Date().getTime();
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    let api: Observable<any>;
    if (this.cardData.chart_meta?.timeGraph) {
      let apiArray: Array<Observable<any>> = [];
      let params1 = JSON.parse(JSON.stringify(this.params));
      let params2 = JSON.parse(JSON.stringify(this.params));
      if (this.cardData.chart_meta.timeGraph == 'Year') {
        params1['report_parameters']['date_range']['start_date'] = new Date(this.subFilter['compareYear1']).getFullYear() + '-01-01';
        params1['report_parameters']['date_range']['end_date'] = new Date(this.subFilter['compareYear1']).getFullYear() + '-12-31';
        params2['report_parameters']['date_range']['start_date'] = new Date(this.subFilter['compareYear2']).getFullYear() + '-01-01';
        params2['report_parameters']['date_range']['end_date'] = new Date(this.subFilter['compareYear2']).getFullYear() + '-12-31';
      }
      apiArray.push(this.apiService.postBaseURL(this.cardData.dataURL.data.url, params1));
      apiArray.push(this.apiService.postBaseURL(this.cardData.dataURL.data.url, params2));
      api = forkJoin(apiArray);
    } else {
      api = this.apiService.postBaseURL(this.cardData.dataURL.data.url, this.params);
    }
    this.dataSubscription = api.subscribe({ next: result => {
      this.tableValue = [];
      if (this.cardData.chart_meta?.timeGraph) {
        let dimension = this.params.report_parameters.dimensions[0];
        let timeDimension = this.cardData.chart_meta.timeGraph.toLowerCase();
        result[0].forEach((row: any) => {
          let newRow = {};
          this.params.report_parameters.dimensions.forEach(dimensionName => {
            newRow[dimensionName] = row[dimensionName];
          });
          newRow[this.params['report_parameters'].metrics[0] + '__sum__' + timeDimension + '1'] = row[this.params['report_parameters'].metrics[0] + '__sum'];
          let index = result[1].findIndex(el => el[dimension] == row[dimension]);
          if (index > -1) {
            newRow[this.params['report_parameters'].metrics[0] + '__sum__' + timeDimension + '2'] = result[1][index][this.params['report_parameters'].metrics[0] + '__sum'];
            result[1].splice(index, 1);
          } else {
            newRow[this.params['report_parameters'].metrics[0] + '__sum__' + timeDimension + '2'] = 0;
          }
          this.tableValue.push(newRow);
        });
        result[1].forEach((row: any) => {
          let newRow = {};
          this.params.report_parameters.dimensions.forEach(dimensionName => {
            newRow[dimensionName] = row[dimensionName];
          });
          newRow[this.params['report_parameters'].metrics[0] + '__sum__' + timeDimension + '1'] = 0;
          newRow[this.params['report_parameters'].metrics[0] + '__sum__' + timeDimension + '2'] = row[this.params['report_parameters'].metrics[0] + '__sum'];
          this.tableValue.push(newRow);
        });
        this.tableValue.sort((a, b) => (a[dimension] > b[dimension]) ? 1 : -1);
      } else {
        this.tableValue = [...result];
      }
      this.timely = this.params.report_parameters.time_dimension;
      if (!this.timely) {
        let dimension = this.cardData.dimension;
        dimension = dimension.includes(',') ? dimension.split(',')[0] : dimension;
        let nullValue = this.tableValue.findIndex((el: any) => el[dimension] == null);
        if (nullValue > -1) {
          let emptyNull = true;
          if (!this.cardData?.chart_meta?.hideOthers) {
            this.cardData.metrics.forEach((element: any) => {
              if (this.tableValue[nullValue][element.key + '__sum']) {
                emptyNull = false;
              }
            });
          }
          if (!emptyNull) {
            this.tableValue[nullValue][dimension] = 'Others';
          } else {
            this.tableValue.splice(nullValue, 1);
          }
        }
      }
      if (this.cardData.chart_meta?.filterResult) {
        this.tableValue.forEach((row: any) => {
          for (let i = 0; i < this.cardData.chart_meta.filterResult.length; i++) {
            let filterResult = this.cardData.chart_meta.filterResult[i];
            if (row[filterResult.labelKey.key] && row[filterResult.valueKey]) {
              let labelKey = filterResult.labelKey.values.find((value: any) => row[filterResult.labelKey.key] == value.key);
              if (labelKey && (!filterResult?.excludeValues || !filterResult.excludeValues.includes(row[filterResult.valueKey]))) {
                row[labelKey.name] = row[filterResult.valueKey];
              }
            }
            delete row[filterResult.labelKey.key];
            delete row[filterResult.valueKey];
          }
        });
        this.tableValue = this.clubArray(this.tableValue);
      }
      if (this.tableValue.length > 0) {
        this.resultsArrived(false);
      } else {
        this.resultsArrived(true);
      }
    }, error: error => {
      this.resultsArrived(true);
    }});
  }

  clubArray(arr: Array<any>) {
    return arr.reduce((acc, val, ind) => {
      const index = acc.findIndex((el: any) => {
        let same = true;
        for (let i = 0; i < this.cardData.chart_meta.filterId.length; i++) {
          if (el[this.cardData.chart_meta.filterId[i]] != val[this.cardData.chart_meta.filterId[i]]) {
            same = false;
            break;
          }
        }
        return same;
      });
      if (index !== -1) {
        acc[index] = { ...acc[index], ...val };
      } else {
        acc.push(val);
      };
      return acc;
    }, []);
  };

  resultsArrived(empty: boolean) {
    this.resultArrived = true;
    this.resultsArrivedEvent.emit(true);
    this.resultEmpty = empty;
    this.emptyEvent.emit(empty);
    this.loadedEvent.emit(true);
    this.endTime = new Date().getTime();
    this.mixpanelWidgetEvent();
    this.cdr.detectChanges();
  }

  downloadFile() {
    this.utilService.setToast('', 'success', { html: '<div class="spinner-border text-primary" role="status"><span class="sr-only">Loading...</span></div><span class="ml-2 d-color sbh-14">The data is being downloaded &nbsp;&nbsp;</span><span class="t-14 l-color">' + this.cardData.title + '</span>' });
    let time_dimension = this.timely ? (this.timely.substring(0, 1) + this.timely.substring(1).replace('ly', '')) : '';
    let response = [
      this.datatableConfig.meta.downloadFields.map((field: any) => field.name == 'time_dimension' ? time_dimension : field.name),
      ...this.tableValue.map((row: any) => {
        let output = [];
        this.datatableConfig.meta.downloadFields.forEach((field: any) => output.push(this.formatDownloadData(row[field.key == 'time_dimension' ? this.timely : field.key], field?.type)));
        return output;
      })
    ].map(e => e.join(",")).join("\n");
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += response;
    let encodedUri = encodeURI(csvContent);
    let link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', this.cardData.title + '.csv');
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    this.utilService.clearToast();
    this.utilService.setToast(this.cardData.title + ' downloaded successfully', 'success');
  }

  formatDownloadData(value: any, type: string) {
    if (!type) {
      return value;
    }
    if (type == 'percentage') {
      return Number(value.toFixed(2)) + ' %'
    } else if (type == 'date') {
      return format(new Date(value), "dd MMM '\''") + format(new Date(value), "yy");
    } else if (type == 'time_dimension') {
      if (this.timely == 'monthly') {
        return format(new Date(value), "MMM '\''") + format(new Date(value), "yy");
      } else if (this.timely == 'year') {
        return format(new Date(value), "yyyy");
      } else {
        return format(new Date(value), "dd MMM");
      }
    }
  }

  trackByFn(index: number, field: any) {
    return field[this.rowAction.id_selector];
  }

  rowActionEvent(row: any) {
    switch (this.rowAction.controlType) {
      case (DatatableConfig.LINK):
        this.router.navigateByUrl(this.rowAction.key + row[this.rowAction.id_selector]);
        break;

      case (DatatableConfig.PANE):
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'id': row[this.rowAction.id_selector], 'paneType': this.rowAction.key, 'page': this.getReconType(this.rowAction.key), 'permission': row['current_user_permission'] });
        break;

      case (DatatableConfig.EDITPANE):
        if (row[this.rowAction.id_selector]) {
          let options = this.rowAction.key == 'editMeetingActionItems' ? { 'paneType': DatatableConfig.ACTIONITEM, 'isActionItemPane': true } : { 'paneType': DatatableConfig.FORMPANE };
          this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, ...options, 'data':{'id': row[this.rowAction.id_selector], 'key': this.rowAction.key}, 'permission': row['current_user_permission'] });
        }
        break;

      case (DatatableConfig.REVENUEPANE):
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'id': row[this.rowAction.id_selector], 'paneType': (this.datatableConfig.footerTitle.toLowerCase().includes('goal') ? DatatableConfig.GOALS : DatatableConfig.LINEITEM) });
        break;
    }
  }

  getReconType(type: string) {
    switch(type){
      case(DatatableConfig.LEADRECON): return 'leadDetail';
      case(DatatableConfig.CAMPAIGNRECON): 
      case(DatatableConfig.REVENUEPANE): return 'campaignDetail';
      case(DatatableConfig.GOALRECON): return 'goalDetail';
    }
  }

  getColumnsLength() {
    let type = this.expanded ? 'maxColumnsShowable' : 'minColumnsShowable';
    this.columnsLength = this.columns.length < this.datatableConfig[type] ? this.columns.length : this.datatableConfig[type];
  }

  onContextMenu(event: any, row: any) {
    if (this.datatableConfig?.rightClickDropdownOptions?.length) {
      event.preventDefault();
      const rightClickData = {
        'data': row,
        'event': event,
        'dropdownOptions': this.datatableConfig?.rightClickDropdownOptions,
      };
      this.rightClickData = rightClickData;
    }
  }

  handleRightClickSelection(event: any) {
    const url = this.getEndActionUrl();
    const rowData = event.data;
    const id = event.data[this.rowAction.id_selector];
    let detailPageUrl = this.datatableConfig?.detailPageUrl;
    this.dataShare.setRightClickEntityDetails({
      url: url, id: id, data: event.data
    });
    let addButtonId = this.rowAction.key;
    if (addButtonId.charAt(addButtonId.length - 1) == '/') {
      addButtonId = addButtonId.slice(0, -1);
    }
    let data = { id: id, name: event?.data?.name, content_type_name: event?.data?.content_type_name };
    switch (event.option?.actionType?.name) {

      case "edit":
        if (['Meeting', 'Contact', 'Master Agencies', 'Action Item', 'Commitment'].includes(this.datatableConfig.footerTitle) && id) {
          this.dataShare.toggleCommonSidePaneState({
            'id': id,
            'key': this.rowAction.key, 'isOpened': true
          });
        } else {
          this.formUtilService.setCreateEditForm(id, addButtonId, event?.data?.current_user_permission);
        }
        break;

      case DatatableConfig.DUPLICATE:
        this.formUtilService.setDuplicateEntityForm(addButtonId, id);
        break;

      case DatatableConfig.DELETE:
      case DatatableConfig.ARCHIVE:
        this.showDialogBox(event.option?.actionType?.name, id, url);
        break;

      case "openInNewTab":
        window.open(window.location.protocol + "//" + window.location.host + "/" + environment.base_url + detailPageUrl + id);
        break;

      case "openInAdServer":
        //This feature will be integrated in future as it requires BE change.
        //Expect a key like adserver_url from BE, and then redirect to that URL.
        break;

      case "copyName":
        const fieldName = this.datatableConfig.meta?.copyFieldName;
        const snackbarFieldName = this.datatableConfig.meta?.snackbarFieldName || (this.datatableConfig.footerTitle + ' name');
        navigator.clipboard.writeText(rowData[fieldName]);
        this.utilService.setToast(snackbarFieldName + ' copied', 'success');
        break;

      case "copyLink":
        navigator.clipboard.writeText(window.location.protocol + "//" + window.location.host + "/" + environment.base_url + detailPageUrl + id);
        this.utilService.setToast(this.datatableConfig.footerTitle + ' link copied', 'success');
        break;

      case "viewApprovals":
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'id': id, 'paneType': DatatableConfig.APPROVALPANE, 'tab': 'Approvals' });
        break;

      case "viewHistory":
        this.showHistoryPane("changeHistory", event, addButtonId, id);
        break;

      case "comments":
        this.showHistoryPane("commentsPane", event, addButtonId, id);
        break;

      case "reconcileRevenue":
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'page': detailPageUrl.replace('core/', '').split('/')[0], 'id': id, 'paneType': DatatableConfig.REVENUEPANE });
        break;

      case "managePermissions":
        let [activeUrl, urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': DatatableConfig.PERMISSIONS, 'page': activeUrl.replace('/core/', ''), 'formName': 'permissions_groups', 'expandSidePane': true, 'data': data, 'permission':event?.data?.current_user_permission  });
        break;

      case "manageAttributions":
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'page': url, 'formName': 'reattributions', 'paneType': DatatableConfig.REATTRIBUTE, 'expandSidePane': true, 'data': data ,'permission':event?.data?.current_user_permission, 'confirmOnClose':true, fromCore:true });
        break;
    }
  }

  showHistoryPane(paneType, event, addButtonId, id) {
    this.pageConfig.getButtonConfig(paneType).subscribe(async result => {
      let config = result.reverse().find(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == addButtonId)));
      if (config && config.type) {
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'activeURL': '/' + this.datatableConfig?.detailPageUrl + id, 
          config: config, paneType: 'HistoryPane', globalName: (paneType == "commentsPane"? "Comments": "Change history") });
        
        let name;
        const type = this.getRouteTypes(config['meta']?.routeTypes);
        switch(this.datatableConfig.footerTitle) {
          case 'Meeting':
            name = format(new Date(event.data?.meetingDateTime), 'dd LLL yy') + ', ' +event.data?.meetingType?.name + ', ' + event.data?.salesPerson?.name;
            break;
          case 'Ticket':
            name = event.data.display_entity_name;
            break;
          case 'Action Item':
            name = event.data.action_summary;
            break;
          default:
            name = event?.data?.name
        }
        const data = {
          breadCrumb: [{ id: id, name: name, type: type}],
          disablePane: true,
          content_type_id: event?.data?.content_type_id,
          content_type_name: event?.data?.content_type_name,
          globalName: (paneType == "commentsPane"? "Comments": "Change history"),
          id: id,
          isOpened: "true",
          name: name,
          tab: config['meta']?.detailTab,
          type: type,
          fromDatatable: true
        }
        setTimeout(() => {
          this.dataShare.setHistoryPaneDetails(data);
        }, 500);
      }
    });
  }

  getRouteTypes(routeTypes) {
    if(routeTypes && Array.isArray(routeTypes)) {
      let detailPageUrl = this.datatableConfig?.detailPageUrl;
      if (detailPageUrl.charAt(detailPageUrl.length - 1) == '/') {
        detailPageUrl = detailPageUrl.slice(0, -1);
      }
      detailPageUrl = detailPageUrl.split("/")[1]

      if (['Meeting', 'Contact', 'Master Agencies', 'Action Item'].includes(this.datatableConfig.footerTitle)) {
        detailPageUrl = this.datatableConfig.footerTitle;
      }
      const routeType = routeTypes.filter(type => type.key == detailPageUrl);
      if(routeType && routeType.length) {
        return routeType[0]['type'];
      }
    }
  }

  getEndActionUrl(): string {
    let url = this.datatableConfig.dataURL.split('?')[0];
    if (this.datatableConfig?.meta?.coreDataURL) {
      url = this.datatableConfig.meta.coreDataURL;
    }
    return url;
  }

  showDialogBox(type, id, url) {
    switch (type) {
      case DatatableConfig.DELETE:
        this.dataShare.showDialogBox({
          icon: "icon2-warning",
          title: "Delete " + this.datatableConfig.footerTitle,
          irreversible: true,
          message: 'Are you sure you want to delete this ' + this.datatableConfig.footerTitle + '?',
          actions: [
            {
              text: "Cancel",
              class: "btn btn-light btn-lg sbh-14 d-color mr-2",
              onClick: () => { }
            }, {
              text: "Delete",
              closeable: false,
              class: "btn btn-danger sbh-14 btn-lg",
              onClick: () => {
                this.delete(id, url);
              }
            }
          ]
        });
        break;
      case DatatableConfig.ARCHIVE:
        this.dataShare.showDialogBox({
          icon: "icon2-warning",
          title: "Archive " + this.datatableConfig.footerTitle,
          message: 'Are you sure you want to archive this ' + this.datatableConfig.footerTitle + '?',
          actions: [
            {
              text: "Cancel",
              class: "btn btn-light btn-lg sbh-14 d-color mr-2",
              onClick: () => { }
            }, {
              text: "Archive",
              closeable: false,
              class: "btn btn-primary sbh-14 btn-lg",
              onClick: () => {
                this.archive(id, url);
              }
            }
          ]
        });
        break;
    }
  }

  delete(id: string, url: string) {
    this.service.deleteDatatableEndActionsRow(url, id).subscribe((result) => {
      this.dataShare.closeDialogBox();
      this.utilService.setToast(this.datatableConfig.footerTitle + ' deleted successfully', 'success');
    }, error => {
      this.dataShare.closeDialogBox();
      if (error && "status" in error && error["status"] == 405 && "error" in error && "message" in error["error"]) {
        this.utilService.setToast(error["error"]['message'], 'error');
      } else {
        this.utilService.setToast('Either Configurations missing or check for error', 'error');
      }
    });
  }

  archive(id: string, url: string) {
    this.service.archiveDatatableEndActionsRow(url, id).subscribe((result) => {
      this.dataShare.closeDialogBox();
      this.utilService.setToast(this.datatableConfig.footerTitle + ' archived successfully', 'success');
    }, error => {
      this.dataShare.closeDialogBox();
      if (error && "status" in error && error["status"] == 405 && "error" in error && "message" in error["error"]) {
        this.utilService.setToast(error["error"]['message'], 'error');
      } else {
        this.utilService.setToast('Either Configurations missing or check for error', 'error');
      }
    });
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title, this.expanded, this.startTime, this.endTime, this.filtersMixpanel);
  }

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
}
