import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { NotificationShare } from 'src/app/_services/notitificationShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

@Component({
  selector: 'app-common-side-pane',
  templateUrl: './common-side-pane.component.html',
  styleUrls: ['./common-side-pane.component.scss']
})
export class CommonSidePaneComponent implements OnInit {
  @Input() paneData: any;
  @Input() expandSidePane: boolean;
  id: string;
  isEdit = false;
  editConfig: any;
  isDisabled = false;
  DatatableConfig = DatatableConfig;
  showLeadSummary: boolean;
  tab: string;
  isPackage = false;
  paneType: string;
  confirmOnClose: boolean = false;
  constructor(private dataShare: DataShareService,
    private notificationShare: NotificationShare,
    private pageConfig: PageComponentActionsService,
    private service: ApiService,
    private cdr: ChangeDetectorRef,
    private formUtilService: FormUtilService) { }

  ngOnInit(): void {
    if (this.paneData) {
      this.paneType = this.paneData['paneType']; 
      this.confirmOnClose = this.paneData?.confirmOnClose;
      this.id = this.paneData['id'];
      if(this.paneData?.data){
        this.paneData['name'] = this.paneData.data?.name;
        this.paneData['id'] = this.paneData.data?.id;
        this.paneData['type'] = this.paneData.data?.content_type_name;
      }
    }
    if ([DatatableConfig.APPROVALPANE, DatatableConfig.LEAD_DETAILS].includes(this.paneType)) {
      if (this.paneData['showLeadSummary'] === undefined || this.paneData['showLeadSummary'] === null) {
        this.showLeadSummary = true;
      } else {
        this.showLeadSummary = this.paneData['showLeadSummary'];
      }
      if (this.paneData['tab']) {
        this.tab = this.paneData['tab'];
      } else {
        this.tab = 'leadSummary';
      }
    } else if (this.paneType == DatatableConfig.PACKAGES) {
      this.isPackage = true;
    }
    if (![DatatableConfig.REPORT, DatatableConfig.REVENUEPANE].includes(this.paneType)) {
      this.config(this.paneType);
    }
    this.cdr.detectChanges();
  }

  getEntryLevel(entryLevel: string) {
    if (entryLevel == 'Lead') {
      return 'leadDetail';
    } else if (entryLevel == 'Campaign') {
      return 'campaignDetail';
    }
  }

  config(url: string) {
    this.pageConfig.getButtonConfig('isEdit').subscribe(async result => {
      if (result) {
        let buttonConfig = [];
        result.reverse().filter(el => el['identifier'].filter((config: any) => { if (config.name === url) { buttonConfig.push(el) } }));
        if (buttonConfig.length > 0) {
          let isEditDisabled = false;

          if (buttonConfig && buttonConfig['type'] && buttonConfig['meta'] && buttonConfig['meta']['checkIfButtonDisabled']) {
            await this.service.getBaseURL(buttonConfig['meta']['checkIfButtonDisabled']['url'] + this.id).toPromise().then(res => {
              if (res && res.results && res.results.length > 0) {
                isEditDisabled = true;
              }
            }, err => {
              if (err) {
                isEditDisabled = false;
              }
            });
          }

          this.isEdit = !isEditDisabled;
          this.editConfig = buttonConfig[0];
        }
      }
    });
  }

  async toggleEdit(config: any) {
    if (!this.isDisabled) {
      this.isDisabled = true;
      if (config && config.type) {
        let editData = {
          id: this.id
        };
        this.formUtilService.setCreateEntityForm(config, true, editData, {});
      }

      setTimeout(() => {
        this.isDisabled = false;
      }, 2000);
    }
  }

  openEditPane(event?: any) {
    this.close();
    this.toggleEdit(event ? event : this.editConfig);
  }

  dialogToClose() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Discard",
      message: "Are you sure you want to discard changes?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => { }
        }, {
          text: "Discard",
          class: "btn btn-primary sbh-14 btn-lg",
          onClick: () => {
            this.close();
          }
        }
      ]
    });
  }

  close() {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': false });
    if (this.paneType == DatatableConfig.REPORT) {
      this.notificationShare.setReports(false);
    } else if (this.paneType == DatatableConfig.REVENUEPANE && this.paneData['editLevel']) {
      setTimeout(() => {
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': DatatableConfig.REVENUEPANE, 'id': this.paneData['editLevelId'], 'page': this.getEntryLevel(this.paneData['editLevel']), 'name': this.paneData['editLevelName'] });
      }, 500);
    }
  }
}

