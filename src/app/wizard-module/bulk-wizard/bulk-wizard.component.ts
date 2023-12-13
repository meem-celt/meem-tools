import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BulkService } from '../_service/bulkprocess.service';
import { WizardService } from '../_service/wizard.service';
import { Router } from '@angular/router';
import { MixpanelService } from "src/app/_services/mixpanel.service";
import { UtilsService } from 'src/app/_services/utils.service';
import { Observable } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';

@Component({
  selector: 'bulk-wizard',
  templateUrl: './bulk-wizard.component.html',
  styleUrls: ['./bulk-wizard.component.scss'],
  host: {
    class: 'h-100'
  }
})
export class BulkWizardComponent implements OnInit, OnDestroy {
  @Input() name: string;
  @Input() id;
  @Input() isConfigDisabled:Boolean;
  @Input() errorMessage;
  wizardTitle: string;
  wizardTabs: any;
  initialValue: any;
  lineItemUrl: string;
  wizardRedirectionURL: string;
  displayData = {};
  activeWizardTab: any;
  server: string = '';
  activeTabIndex: number = 0;
  jump: number = 0;
  caption: string = "Enter Details";
  submit = 0;
  loaded = false;
  isFormValid = false;
  populated = false;
  wizardData: any;
  dataTableHeight: string;
  targetingType: string;
  isFormSubmitted = false;
  tabChangeFlag  = true;
  changeTabFlag = 0;
  sessionStorageUpdate = false;
  modalSubscription;
  successCount = 0;
  errorCount = 0;
  LineItemCount = 0;
  isProcessing = false;
  isProgressing = false;
  isCentPercentComplete = false;
  activityStartTime: number;
  mixpanelTitle: string;
  bulkSuccess: boolean = false;
  tabChangeClicked = true;
  constructor(private modalService: BsModalService,
    private router: Router,
    private service: ApiService,
    private dataShare: DataShareService,
    private mixpanelService: MixpanelService,
    private wizardService: WizardService,
    private utilService: UtilsService,
    private fieldCS: FieldControlService,
    private cdr: ChangeDetectorRef) {
    this.dataShare.getBulkUploadCompltedStatus().subscribe(result => {
      this.bulkSuccess = result ? true : false;
    });
  }

  ngOnInit(): void {
    this.activityStartTime = new Date().getTime();
    this.getTabs(this.name);
    this.dataTableHeight = document.documentElement.style.getPropertyValue('--height');
    document.querySelector("body").className = 'overflow-y-hidden';
  }


  isAtCentPecent(value){
    this.isProcessing = !value;
    this.isCentPercentComplete=value;
    this.isProgressing = false;
  }

  openModal() {
    if (this.isProgressing) {
      this.utilService.setToast('Bulk Operation in progress. Please wait.');
      return;
    }
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Discard",
      message: "Are you sure you want to discard changes?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color me-2",
          onClick: () => {}
        }, {
          text: "Discard",
          class: "btn btn-primary sbh-14 btn-lg",
          onClick: () => {
            let timeTaken = new Date().getTime() - this.activityStartTime;
            this.mixpanelService.wizardEvent(this.mixpanelTitle, '', false, 'WizardClosed', '', timeTaken);
            this.ngOnDestroy();
          }
        }
      ]
    });
  }

  getTabs(pageName) {
    this.service.getTabConfiguration(pageName).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.wizardData = result[0];
        this.wizardTitle = result[0]['title'];
        this.wizardTabs = result[0].tab;
        this.wizardRedirectionURL = result[0].redirectionURL;
        this.targetingType = result[0]['meta'] && result[0]['meta']['type'] ? result[0]['meta']['type'] : ''
        this.changeTab(true);
        this.setWizardData();
      }
    });
  }

  setWizardData() {
    if (this.id) {
      if (this.wizardData['meta'] && this.wizardData['meta']['customGetURL']) {
        this.service.getBaseURL(`${this.wizardData['meta']['customGetURL']}${this.id}/?depth=1`).subscribe(result => {
          sessionStorage.setItem("wizard", JSON.stringify(result));
          sessionStorage.setItem("wizardProcessed", JSON.stringify(result));
          this.sessionStorageUpdate = true;
        })
      } else {
        this.service.getBaseURL(`${this.wizardData['url']}${this.id}/?depth=1`).subscribe(result => {
          sessionStorage.setItem("wizard", JSON.stringify(result));
          sessionStorage.setItem("wizardProcessed", JSON.stringify(result));
          this.sessionStorageUpdate = true;
        })
      }
    } else {
      sessionStorage.setItem("wizard", JSON.stringify({}));
      sessionStorage.setItem("wizardProcessed", JSON.stringify({}));
      this.sessionStorageUpdate = true;
    }
    this.updateDisplayData();
    setTimeout(() => {
      this.loaded = true;
      this.cdr.detectChanges();
    }, 1000);
  }

  changeFormValidity(event) {
    this.isFormValid = event;
    this.isProcessing = false;
  }

  handleTabChanged(jump) {
    if (this.isProgressing) {
      this.utilService.setToast('Bulk Operation in progress. Please wait.');
      return;
    }
    let wizard = JSON.parse(sessionStorage.getItem('wizard'));
    this.jump = this.activeTabIndex;
    if (this.jump == 1) {
      let process = false;
      if (wizard?.lineItems && wizard.lineItems.length > 0) {
        wizard.lineItems.forEach(lineItem => {
          let key = lineItem?.goals ? 'goals' : 'proposal_line_item';
          if (lineItem?.[key] && lineItem[key].length > 0) {
            process = true;
          }
        })
      }
      if (process) {
        this.tabChangeClicked = true;
        this.switchTab(jump);
      } else {
        this.utilService.setToast(`No ${this.wizardTitle} added`);
      }
    } else {
      if (jump == -1 && wizard?.lineItems && wizard.lineItems.length > 0) {
        wizard.lineItems.forEach(lineItem => {
          let key = lineItem?.goals ? 'goals' : 'proposal_line_item';
          if (lineItem?.[key] && lineItem[key].length > 0) {
            lineItem[key].forEach(goal => {
              delete goal?.bulkcreationstatus;
              delete goal?.targetingJSON?.errors;
            });
          }
        })
        sessionStorage.setItem('wizard', JSON.stringify(wizard));
      }
      this.tabChangeClicked = true;
      this.switchTab(jump);
    }
  }

  switchTab(jump) {
    this.changeTabFlag = jump;
    this.jump += jump;
    if (this.jump == this.wizardTabs.length - 1) {
      this.isProcessing = false;
      this.isCentPercentComplete = false;
    } else {
      this.isProcessing = true;
    }
    jump==-1 ? this.changeTab({}) : this.submit++;
    setTimeout(() => {
      this.changeTabFlag = 0;
      this.cdr.detectChanges();
    }, 1500);
  }

  changeTab($event) {
    if (!this.tabChangeClicked) {
      return;
    }
    if (this.activeWizardTab && this.activeWizardTab.meta) {
      let clearCheck = sessionStorage.getItem('clearCheck');
      if (this.activeWizardTab.meta.clearTab && clearCheck) {
        let data = JSON.parse(sessionStorage.getItem('wizard'))
        if (data && (data.hasOwnProperty('campaigns') && clearCheck != data['campaigns']['id'])
          || (data.hasOwnProperty('proposals') && clearCheck != data['proposals']['id'])) {
          if (data['lineItems']) {
            delete data['lineItems'];
            sessionStorage.setItem('wizard', JSON.stringify(data));
          }
          let dataProcessed = JSON.parse(sessionStorage.getItem('wizard'))
          if (dataProcessed && dataProcessed['lineItems']) {
            delete dataProcessed['lineItems'];
            sessionStorage.setItem('wizardProcessed', JSON.stringify(dataProcessed));
          }
        }
      }
    }

    this.tabChangeClicked = false;
    this.tabChangeFlag = false;
    this.changeTabFlag = 0;
    this.activeTabIndex = this.jump;
    this.activeWizardTab = this.wizardTabs[this.activeTabIndex];

    setTimeout(() => {
      this.tabChangeFlag = true;
      this.cdr.detectChanges();
    });
      
    this.updateDisplayData();
  }

  updateDisplayData() {
    this.displayData = JSON.parse(sessionStorage.getItem('wizard'));
  }

  get keyValue() {
    if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty('meta') && this.activeWizardTab['meta'].hasOwnProperty('getkey')) {
      const key = this.activeWizardTab['meta']['getKey'];
      const data = JSON.parse(sessionStorage.getItem("wizard"));
      if (data && data.hasOwnProperty(key)) {
        return data[key];
      }
    }
    if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty('meta') && this.activeWizardTab['meta'].hasOwnProperty('getProcessedkey')) {
      const key = this.activeWizardTab['meta']['getProcessedkey'];
      const data = JSON.parse(sessionStorage.getItem("wizardProcessed"));
      if (data && data.hasOwnProperty(key)) {
        return data[key];
      }
    }
    return undefined;
  }

  overrideSubmitURL(event) {
    if (this.wizardData && this.wizardData.hasOwnProperty('url')) {
      this.wizardData['url'] = event;
    }
  }

  submitWizard() {
    this.isProcessing = true;
    this.isProgressing = true;
    if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty('meta')) {
      const rawData = JSON.parse(sessionStorage.getItem('wizard'));
      const data = JSON.parse(sessionStorage.getItem('wizardProcessed'));
      if (this.activeWizardTab['meta'].hasOwnProperty('checkForLeadType')) {
        const checkForLeadType = this.activeWizardTab['meta']['checkForLeadType'];
        const leadType = rawData[checkForLeadType['key']]['name'];
        const mataDataAPI = checkForLeadType['value'][leadType];
        this.activeWizardTab.meta = mataDataAPI ? this.activeWizardTab['meta'][mataDataAPI] : this.activeWizardTab['meta'][checkForLeadType['value']['default']];
      }
      let bulkService = new BulkService(this.service, this.dataShare, this.mixpanelService, this.wizardService, this.fieldCS);
      bulkService.mixpanelTitle = this.mixpanelTitle;
      bulkService.activityStartTime = this.activityStartTime;
      bulkService.processData(this.activeWizardTab.meta, data, rawData);
    }
  }

  lineItemSubmitWizard() {
    if (this.lineItemUrl) {
      const dataArr = JSON.parse(sessionStorage.getItem('wizardProcessedLineItems'));
      this.LineItemCount = dataArr.length;

      for (let i = 0; i < dataArr.length; i++) {
        const data = dataArr[i];
        let url = this.lineItemUrl;
        let api: Observable<any>;
        
        if (data['id']) {
          let patchData = {id: parseInt(this.id, 0)};
          
          if (this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['includeParamsInUrl']) {
            url = url + this.id;
          }
          
          this.service.patchBaseURL(url, '', patchData).subscribe({
            next: ()=>{},
            error: ()=>{this.isFormSubmitted = false;}
          });

        } else {
          let postFormData = data;
          api = this.service.postBaseURL(url, postFormData);
        }
        api.subscribe({ error: () => this.isFormSubmitted = false });
      }
    }
  }

  removeKeyValueFromPatchData(putFormData) {
    if (this.wizardData['meta']['params']) {
      this.wizardData['meta']['params'].forEach(param => {
        delete putFormData[param];
      });
    }
    return putFormData;
  }

  submitUpdated() {
    this.submit += 1;
  }

  toNavigate() {
    if (this.isProgressing) {
      this.utilService.setToast('Bulk Operation in progress. Please wait.');
      return;
    }
    if (this.router.url.includes(this.wizardRedirectionURL)) {
      this.dataShare.setPageReload(true);
    } else {
      const rawData = JSON.parse(sessionStorage.getItem('wizard'));
      this.router.navigate([this.wizardRedirectionURL, rawData['lead']['id']]);
    }

    this.ngOnDestroy();
  }

  titleEvent(event: string) {
    this.mixpanelTitle = event;
  }

  ngOnDestroy() {
    document.documentElement.style.setProperty('--height', this.dataTableHeight);
    document.querySelector("body").className = 'overflow-y-auto';
    sessionStorage.removeItem("wizard");
    sessionStorage.removeItem("wizardProcessed");
    sessionStorage.removeItem("wizardLineItems");
    sessionStorage.removeItem("wizardProcessedLineItems");
    sessionStorage.removeItem("wizardValidations");
    sessionStorage.removeItem("adServer");
    sessionStorage.removeItem("bulkOperationType");
    sessionStorage.removeItem("clearCheck");
    this.modalService.hide(12);
  }
}
