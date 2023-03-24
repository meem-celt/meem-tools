import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { NotificationShare } from 'src/app/_services/notitificationShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-common-side-pane',
  templateUrl: './common-side-pane.component.html',
  styleUrls: ['./common-side-pane.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CommonSidePaneComponent implements OnInit {
  id: string;
  isEdit = false;
  editConfig: any;
  isDisabled = false;
  DatatableConfig = DatatableConfig;
  paneType: string;
  confirmOnClose: boolean = false;
  permission: string;
  paneData: any;
  expandSidePane: boolean;
  isPaneOpen: boolean;
  currentTab: string;
  
  constructor(private dataShare: DataShareService,
    private notificationShare: NotificationShare,
    private pageConfig: PageComponentActionsService,
    private service: ApiService,
    public cdr: ChangeDetectorRef,
    private formUtilService: FormUtilService,
    private router: Router,
    private mixpanelService: MixpanelService) { }

  ngOnInit(): void {
    this.dataShare.getToggleCommonSidePaneState().subscribe(result => {
      if (result) {
        document.querySelector("body").className = result['isOpened'] ? 'overflow-y-hidden' : 'overflow-y-auto';
        this.expandSidePane = result.hasOwnProperty('expandSidePane') ? result['expandSidePane'] : this.getPaneClass(result['paneType']);
        if (result['isOpened']) {
          this.paneData = result;
          this.setValues();
        } else if (result['redirectUrl']) {
          setTimeout(() => {
            if (result['queryParams']) {
              this.router.navigate([result['redirectUrl']], { queryParams: result['queryParams'] });
            } else {
              this.router.navigateByUrl(result['redirectUrl'] + result['navigateId']);
            }
          }, 1000);
        } else if (result['reload']) {
          this.dataShare.setPageReload(true);
        }
        this.isPaneOpen = result['isOpened'];
        this.cdr.detectChanges();
      }
    });
  }

  setValues() {
    if (this.paneData) {
      this.paneType = this.paneData['paneType']; 
      this.confirmOnClose = this.paneData?.confirmOnClose;
      this.id = this.paneData['id'];
      this.currentTab = this.paneData['currentTab'];
    }
    if ([DatatableConfig.APPROVALPANE, DatatableConfig.LEAD_DETAILS].includes(this.paneType) &&
      (this.paneData['showLeadSummary'] === undefined || this.paneData['showLeadSummary'] === null)) {
        this.paneData['showLeadSummary'] = true;
    }
    if (this.paneType == DatatableConfig.PACKAGES) {
      this.paneData['isPackage'] = true;
    }
    if (![DatatableConfig.REPORT, DatatableConfig.REVENUEPANE].includes(this.paneType)) {
      this.config(this.paneType);
    }
    if (this.paneData?.permission) {
      this.permission = this.paneData.permission;
    }
    this.mixpanelService.sidePaneSourceEvent(this.getSidePaneName());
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
          let config = buttonConfig[0];

          if (config && config['type'] && config['meta'] && config['meta']['checkIfButtonDisabled']) {
            await lastValueFrom(this.service.getBaseURL(config['meta']['checkIfButtonDisabled']['url'] + this.id)).then(res => {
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
          this.cdr.detectChanges();
        }
      }
    });
  }

  toggleEdit(config: any) {
    if (!this.isDisabled) {
      this.isDisabled = true;
      if (config && config.type) {
        let editData = {
          id: this.id
        };
        this.formUtilService.setCreateEntityForm(config, true, editData, { permission: this.permission });
      }

      setTimeout(() => {
        this.isDisabled = false;
        this.cdr.detectChanges();
      }, 2000);
    }
  }

  openEditPane(event?:any) {
    this.close();
    event?.permission ? this.permission = event['permission'] : true;
    this.toggleEdit(this.editConfig);
  }

  dialogToClose() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Discard",
      message: "Are you sure you want to discard changes?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2"
        }, {
          text: "Discard",
          class: "btn btn-primary sbh-14 btn-lg",
          onClick: this.close
        }
      ]
    });
  }

  getPaneClass(paneType: string) {
    return [DatatableConfig.REVENUEPANE, DatatableConfig.HISTORYPANE, DatatableConfig.NOTIFICATIONSPANE].includes(paneType);
  }

  getSidePaneName(): string {
    const paneType = (this.paneType == DatatableConfig.APPROVALPANE) ? DatatableConfig.LEAD_DETAILS : this.paneType;
    let sidePaneName = paneType[0].toUpperCase();

    for(let i = 1; i < paneType.length; i++) {
      sidePaneName += paneType.charAt(i)
      if (paneType.charAt(i + 1) && paneType.charAt(i + 1) === paneType.charAt(i + 1).toUpperCase()) {
        sidePaneName += ' ';
      }
    }
    if (!sidePaneName.includes("Pane")) {
      sidePaneName += ' Pane';
    }

    return sidePaneName;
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
