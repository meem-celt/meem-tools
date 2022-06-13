import { Component, Input, OnInit } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { forkJoin } from 'rxjs';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'bulk-edit-modal',
  templateUrl: './bulk-edit-modal.component.html',
  styleUrls: ['./bulk-edit-modal.component.scss']
})
export class BulkEditModalComponent implements OnInit {
  @Input() selectedRows = [];
  @Input() bulkEditConfig: any = {};
  tabs = [];
  activeTabIndex = 0;
  activeTab: any;
  submit = 0;
  reset = 1;
  isFormValid = false;
  formConfig: any;
  appendingFieldsIds: any = {};
  datatableFilterParams: any = {};
  defaultSelectAll = true;
  tableUniqueId = '1';
  loaded = false;
  submitBtnDisabled = false;
  tabConfig: any;
  multiAdserver = false;
  fixed = false;
  preset: string;
  targetingData: any;

  constructor(private dataShare: DataShareService, private modalService: BsModalService, private service: ApiService,
    private api: ApiService, private utilService: UtilsService, private mixpanelService: MixpanelService) { }

  ngOnInit(): void {
    document.querySelector("body").style.overflow = "hidden";
    this.getTabs();
    const ids = this.getIds(this.selectedRows);
    this.datatableFilterParams['id__in'] = ids.toString();
    this.checkAdserver();
  }

  getTabs() {
    this.service.getTabConfiguration(this.bulkEditConfig?.formTabUIElement).subscribe(result => {
      if (Array.isArray(result) && result.length > 0) {
        this.tabConfig = result[0];
        this.tabs = result[0].tab;
        this.activeTab = this.tabs[this.activeTabIndex];
        this.loaded = true;
        this.preset = this.tabConfig?.meta?.preset;
      }
    });
  }

  checkAdserver() {
    this.multiAdserver = false;
    if (this.selectedRows?.length && this.tabConfig?.meta?.checkAdserver) {
      let server = '';
      for (let i = 0; i < this.selectedRows.length; i++) {
        if (!server) {
          server = this.selectedRows[i]['server']['name'];
        } else if (server != this.selectedRows[i]['server']['name']) {
          this.multiAdserver = true;
          break;
        }
      }
      if (server == 'Fixed') {
        this.fixed = true;
      }
    }
  }

  onRowSelection(event: any[]) {
    this.selectedRows = event;
  }

  saveProcessedData(data: object) {
    let idField = 'id';
    if (this.activeTab.meta?.idField) {
      idField = this.activeTab.meta.idField;
    }
    this.submitBtnDisabled = true;
    this.dataShare.setLoaderState({ loading: true });
    if (this.activeTab['controlType'] == 'basicDetailsComponent') {
      data = this.removeEmptyKeys(data);
      Object.keys(data).forEach(key => {
        this.mixpanelWidgetEvent(key);
      });
    } else if (this.activeTab['controlType'] == 'targetingComponent') {
      data = data['targetingJSON'];
      data = this.removeEmptyKeys(data);
    }
    const observableArray = [];
    this.selectedRows.forEach(row => {
      const rowData = this.appendValues(data, row);
      if (this.activeTab.meta?.isPostMethod) {
        let url = this.activeTab.meta.url.replace('{id}', row[idField]);
        observableArray.push(this.api.postFormDataBaseURL(url, rowData));
      } else {
        observableArray.push(this.api.patchFormDataBaseURL(this.activeTab.meta.url, row[idField], rowData));
      }
    });

    forkJoin(observableArray).subscribe(res => {
      this.dataShare.setLoaderState({ loading: false });
      this.utilService.setToast(this.formConfig.success_snackbar.message, 'success');
      this.defaultSelectAll = false;
      this.dataShare.toggleReloadDatatable({ reload: true, tableUniqueId: this.tableUniqueId });
      this.reset++;
      this.submitBtnDisabled = false;
    }, (error: any) => {
      this.dataShare.setLoaderState({ loading: false });
      this.utilService.setToast(this.formConfig.error_snackbar.message, "error");
      this.submitBtnDisabled = false;
    });
  }

  setValidation(formValid: boolean) {
    this.isFormValid = formValid;
  }

  getFormConfig(config: any) {
    this.formConfig = config;
    this.formConfig?.fields.forEach(field => {
      if (field?.metaData?.bulkEdit?.rule == "Append") {
        this.appendingFieldsIds[field.key] = field?.metaData?.bulkEdit?.idField;
      }
    });
  }

  closeModal() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Discard",
      message: "Are you sure you want to discard changes?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => {
            this.dataShare.closeDialogBox();
          }
        }, {
          text: "Discard",
          class: "btn btn-primary sbh-14 btn-lg",
          onClick: () => {
            this.ngOnDestroy();
          }
        }
      ]
    });
  }

  removeEmptyKeys(obj) {
    let formattedObj = {};
    for (let key in obj) {
      if (obj[key] && (!Array.isArray(obj[key]) || obj[key].length)) {
        formattedObj[key] = obj[key];
      }
    }
    return formattedObj;
  }

  appendValues(obj, row) {
    let formattedObj = Object.assign({}, obj)
    for (let key in formattedObj) {
      if (this.appendingFieldsIds[key]) {
        formattedObj[key] = formattedObj[key].concat(row[key].map(res => res.id))
      }
    }
    return formattedObj;
  }

  getIds(array: any[]) {
    return array.map(el => el['id']);
  }

  handleTabChange(tab: number) {
    this.activeTabIndex = tab; 
    this.activeTab = this.tabs[this.activeTabIndex];
    this.isFormValid = false;
  }

  get formGroup() {
    if (this.multiAdserver) {
      return this.activeTab['formGroup'] + '_multiAdserver';
    }
    return this.activeTab['formGroup'];
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(field: string) {
    this.mixpanelService.bulkFieldUpdate(this.bulkEditConfig.entityName, field);
  }

  ngOnDestroy() {
    document.querySelector("body").style.overflow = "auto";
    this.modalService.hide(12);
    this.dataShare.toggleReloadDatatable({ reload: true, tableUniqueId: '0' });
  }
}
