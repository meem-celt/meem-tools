import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { format } from 'date-fns/esm';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { MetricService } from 'src/app/_services/metric.service';
import { Utility } from 'src/app/_helper/utils';
import { environment } from 'src/environments/environment';
import { Subscription } from 'rxjs';

@Component({
  selector: 'dashboard-table-chart',
  templateUrl: './table-chart.component.html',
  styleUrls: ['./table-chart.component.scss']
})
export class TableChartComponent implements OnChanges {
  @Output() searchFieldsEmit: EventEmitter<string[]> = new EventEmitter();
  @Output() scrollEmit: EventEmitter<boolean> = new EventEmitter();
  @Input() config: any;
  @Input() expanded: boolean;
  @Input() datatableConfig: any;
  @Input() globalFilter: any;
  @Input() subFilter: any;
  @Input() data: any;
  @Input() multi = false;
  @Input() download: number;
  timeDimension: string;
  height: number;
  columns: any[];
  orderedColumns: any[];
  rowAction: any;
  columnsLength: number;
  rightClickData: any;
  datatableName: string;
  downloadSubscription: Subscription;

  constructor(
    private utilService: UtilsService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private dataShare: DataShareService,
    private formUtilService: FormUtilService,
    private pageConfig: PageComponentActionsService,
    private service: ApiService,
    private metricService: MetricService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes.data?.currentValue && !changes.data.firstChange) || changes.datatableConfig?.currentValue) {
      this.setInitialValues();
    }
    if (changes.data && changes.data.firstChange) {
      this.getDataTableConfigurations();
    }
    if (changes.download?.currentValue) {
      let url = this.config.url ?? 'core/report/';
      let filter = {};
      if (this.globalFilter) {
        filter = { ...this.globalFilter };
      }
      if (this.subFilter) {
        filter = { ...filter, ...this.subFilter };
      }
      let params = this.metricService.setParams(this.config, filter);
      if (this.downloadSubscription) {
        this.downloadSubscription.unsubscribe();
      }
      this.downloadSubscription = this.service.postBaseURL(url, params).subscribe({ next: result => {
        this.metricService.downloadFile(this.config, [...result] , this.datatableConfig.meta.downloadFields, this.timeDimension);
      }, error: error => {
        this.utilService.setToast(this.config?.title + ' download failed');
      }});
    }
  }

  getDataTableConfigurations() {
    let datatable = this.config?.datatable;
    if (datatable) {
      if (this.subFilter?.dimension) {
        datatable = datatable + ' - ' + this.subFilter.dimension.label;
      }
      if (this.datatableName == datatable) {
        return;
      }
      this.datatableName = datatable;
      this.service.getDataTableConfigurations(datatable).subscribe(result => {
        if (result?.results?.[0]) {
          this.datatableConfig = result.results[0];
          this.setInitialValues();
        }
      });
    }
  }

  setInitialValues() {
    this.timeDimension = this.subFilter?.timeDimension;
    let height: number
    if (this.expanded) {
      height = (4 * 196) + 60;
    } else {
      height = (this.config.height * 196) + ((this.config.height - 1) * 20);
    }
    height -= 100;
    height -= this.config?.message ? 50 : 0;
    height -= this.multi ? 75 : 0;
    height -= this.config?.sub_filter_form && this.config?.formBottom ? 50 : 0;
    this.height = height;
    this.columns = this.datatableConfig.columns.sort((a: any, b: any) => a.orderingNumber >= b.orderingNumber ? 1 : -1);
    this.orderedColumns = [...this.columns.filter(column => column.isShownAlways), ...this.columns.filter(column => !column.isShownAlways)];
    this.orderedColumns = this.orderedColumns.slice(0, this.expanded ? this.datatableConfig.maxColumnsShowable : this.datatableConfig.minColumnsShowable);
    this.orderedColumns.sort((a: any, b: any) => a.orderingNumber >= b.orderingNumber ? 1 : -1);
    this.rowAction = this.datatableConfig?.rowAction;
    let searchFields = '';
    this.datatableConfig.columns.forEach((column: any) => {
      if (column.isSearchable) {
        searchFields += ',' + (column.override_search_key ?? column.dataKey);
      }
    });
    this.searchFieldsEmit.emit(searchFields ? searchFields.slice(1).split(',') : []);
    this.getColumnsLength();
    this.cdr.detectChanges();
  }

  clubArray(arr: Array<any>) {
    return arr.reduce((acc, val, ind) => {
      const index = acc.findIndex((el: any) => {
        let same = true;
        for (let i = 0; i < this.config.filterId.length; i++) {
          if (el[this.config.filterId[i]] != val[this.config.filterId[i]]) {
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
        this.utilService.setToast(snackbarFieldName + ' copied');
        break;

      case "copyLink":
        navigator.clipboard.writeText(window.location.protocol + "//" + window.location.host + "/" + environment.base_url + detailPageUrl + id);
        this.utilService.setToast(this.datatableConfig.footerTitle + ' link copied');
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
    if (routeTypes && Array.isArray(routeTypes)) {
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

  showDialogBox(type: string, id: string, url: string) {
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
    this.service.deleteDatatableEndActionsRow(url, id).subscribe({ next: result => {
      this.dataShare.closeDialogBox();
      this.utilService.setToast(this.datatableConfig.footerTitle + ' deleted successfully');
    }, error: error => {
      this.dataShare.closeDialogBox();
      if (error && "status" in error && error["status"] == 405 && "error" in error && "message" in error["error"]) {
        this.utilService.setToast(error["error"]['message'], 'error');
      } else {
        this.utilService.setToast('Either Configurations missing or check for error', 'error');
      }
    }});
  }

  archive(id: string, url: string) {
    this.service.archiveDatatableEndActionsRow(url, id).subscribe({ next: result => {
      this.dataShare.closeDialogBox();
      this.utilService.setToast(this.datatableConfig.footerTitle + ' archived successfully');
    }, error: error => {
      this.dataShare.closeDialogBox();
      if (error && "status" in error && error["status"] == 405 && "error" in error && "message" in error["error"]) {
        this.utilService.setToast(error["error"]['message'], 'error');
      } else {
        this.utilService.setToast('Either Configurations missing or check for error', 'error');
      }
    }});
  }

  scroll(event: any) {
    let obj = event.target;
    if ((obj.scrollTop / (obj.scrollHeight - obj.offsetHeight)) * 100 > 97) {
      this.scrollEmit.emit(true);
    }
  }
}
