import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from '../../_services/dataShare.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Utility } from 'src/app/_helper/utils';
import { Router } from '@angular/router';
import { UtilsService } from 'src/app/_services/utils.service';
import { WizardService } from '../_service/wizard.service';

@Component({
  selector: 'app-wizard',
  templateUrl: './wizard.component.html',
  styleUrls: ['./wizard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WizardComponent implements OnInit {
  @Input() name: string;
  @Input() id: string;
  @Input() duplicateData: boolean;
  @Input() isConfigDisabled: boolean;
  @Input() errorMessage: string;
  dataObj = {};
  caption: string;
  wizardTabs = [];
  wizardTitle: string
  activeTab: any;
  activeTabIndex = 0;
  changeTabIndex = 0;
  submit = 0;
  update = 0;
  tabConfig: any;
  loaded = false;
  isProcessing = false;
  targetingCount = 0;
  targetingData: any;
  metaData = [];
  metaDataConfig: any = {
    mode: 'dark'
  };
  showSummary: boolean;
  summaryIcon: string
  showTargeting: boolean;
  preset: string;
  headerKey: string;
  component: string;
  loaderPosition: number;
  validations: Array<boolean>;
  createAnother = false;
  
  // Mixpanel
  activityStartTime = 0;

  constructor(
    private modalService: BsModalService,
    private service: ApiService,
    private dataShare: DataShareService,
    private mixpanelService: MixpanelService,
    private router: Router,
    private utilService: UtilsService,
    private wizardService: WizardService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    document.querySelector("body").style.overflow = "hidden";
    this.getTabs(this.name);
    if (this.id) {
      // this.getCaptionDetails();
      this.service.getTargetingTabLineItemDetails(this.id).subscribe(result => {
        if (sessionStorage.getItem('wizard')) {
          let data = JSON.parse(sessionStorage.getItem('wizard'));
          data = Object.assign(data, { 'targetingJSON': result.lineItemDetails });
          sessionStorage.setItem('wizard', JSON.stringify(data));
        } else {
          let data = { 'targetingJSON': result.lineItemDetails };
          sessionStorage.setItem('wizard', JSON.stringify(data));
        }
        this.cdr.detectChanges();
      });
    }
    this.activityStartTime = new Date().getTime();
  }

  getCaptionDetails() {
    this.service.getLineItemCaptionData(this.id).subscribe(result => {
      if (result.lead && result.lead.advertiser) {
        this.caption = result.lead.advertiser.name;
      }
      if (result.lead && result.lead.brand) {
        this.caption += ` | ${result.lead.brand.name}`
      }
      if (result.lineItemOption) {
        this.caption += ` | ${result.lineItemOption.name}`;
      }
    });
  }

  getTabs(pageName: string) {
    this.service.getTabConfiguration(pageName).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.tabConfig = result[0];
        this.wizardTabs = result[0].tab;
        this.wizardTitle = result[0]['title'];
        this.activeTab = this.wizardTabs[this.activeTabIndex];
        this.setWizardData();
      }
    });
  }

  setWizardData() {
    if (this.tabConfig?.meta) {
      if (this.tabConfig.meta?.summary) {
        this.showSummary = true;
        if (this.tabConfig.meta.summary?.targeting) {
          this.showTargeting = true;
        }
        if (this.tabConfig.meta.summary?.icon) {
          this.summaryIcon = this.tabConfig.meta.summary.icon;
        }
        if (this.tabConfig.meta.summary?.header) {
          this.headerKey = this.tabConfig.meta.summary.header;
        }
        if (this.tabConfig.meta.summary?.component) {
          this.component = this.tabConfig.meta.summary.component;
        }
      }
      if (this.tabConfig.meta?.preset) {
        this.preset = this.tabConfig.meta.preset;
      }
    }
    this.loaderPosition = this.showSummary ? 40 : 50;
    if (this.id) {
      let url = `${this.tabConfig['url']}${this.id}/?show_all_fields=true&depth=1`;
      if (this.tabConfig['meta'] && this.tabConfig['meta']['customGetURL']) {
        url = `${this.tabConfig['meta']['customGetURL']}${this.id}/?show_all_fields=true&depth=1`;
      }
      this.service.getBaseURL(url).subscribe(result => {
        if (this.duplicateData && result && result['name']) {
          result['name'] = result['name'].concat('_copy');
        }
        sessionStorage.setItem("wizard", JSON.stringify(result));
        sessionStorage.setItem("wizardProcessed", JSON.stringify(result));
        this.validations = Array(this.wizardTabs.length).fill(true);
        this.loaded = true;
        this.cdr.detectChanges();
      });
    } else {
      sessionStorage.setItem("wizard", JSON.stringify({}));
      sessionStorage.setItem("wizardProcessed", JSON.stringify({}));
      this.validations = Array(this.wizardTabs.length).fill(false);
      this.loaded = true;
      this.cdr.detectChanges();
    }
  }

  handleTabChanged(index: number) {
    this.isProcessing = true;
    this.changeTabIndex = index;
    this.submit++;
  }

  closeModal() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Discard",
      message: "Are you sure you want to discard this Line Item?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => { }
        }, {
          text: "Discard",
          class: "btn btn-primary sbh-14 btn-lg",
          onClick: () => {
            this.mixpanelWidgetEvent(false, 'WizardClosed', this.id ? this.id.toString() : '');
            this.ngOnDestroy();
          }
        }
      ]
    });
  }

  setValidation(status: boolean) {
    if (this.validations[this.activeTabIndex] !== status) {
      this.validations[this.activeTabIndex] = status;
      this.cdr.detectChanges();
    }
    this.isProcessing = false;
  }

  changeTab() {
    if (this.changeTabIndex == this.wizardTabs.length) {
      this.saveWizardItem();
    } else {
      this.setSummaryData();
      this.activeTabIndex = this.changeTabIndex;
      this.activeTab = this.wizardTabs[this.activeTabIndex];
    }
  }
  
  getDynamicFormName() {
    if (this.activeTab && this.activeTab.hasOwnProperty('meta') && this.activeTab['meta'] && this.activeTab['meta'].hasOwnProperty('formGroup')) {
      return eval(this.activeTab['meta'].formGroup);
    }
    return this.activeTab['formGroup'];
  }

  saveWizardItem() {
    this.isProcessing = true;
    let createAnother = this.createAnother;
    this.dataShare.setLoaderState({ loading: true });

    setTimeout(() => {
      let formatted_data = this.wizardService.toFormSubmitValue(this.id && !this.duplicateData);
      if (!this.id || (this.id && this.duplicateData)) {
        this.service.createLineItem(formatted_data).subscribe(result => {
          if (result) {
            this.updateTargeting(result.id, result.targeting_id, createAnother, 'NA');
          }
        }, error => {
          this.updateTargeting('', '', createAnother, error.toString());
        });
      } else {
        this.service.updateLineItem(formatted_data, this.id).subscribe(result => {
          if (result) {
            this.updateTargeting(this.id.toString(), result.targeting_id, createAnother, 'NA');
          }
        }, error => {
          this.updateTargeting(this.id.toString(), '', createAnother, error.toString());
        });
      }
      this.dataShare.setRateCardJourney({});
    }, 500);
  }

  async updateTargeting(id: string, targeting_id: string, createAnother: boolean, error: string) {
    let title: string;
    if (this.wizardTitle.includes('Create')) {
      title = this.wizardTitle.replace('Create ', '').toLowerCase();
    } else if (this.wizardTitle.includes('Edit')) {
      title = this.wizardTitle.replace('Edit ', '').toLowerCase();
    } else {
      title = this.wizardTitle.replace('Duplicate ', '').toLowerCase();
    }
    title = title.charAt(0).toUpperCase() + title.slice(1);
    this.mixpanelWidgetEvent(targeting_id ? true : false, error, id);
    let successMessage = `${title} created successfully`;
    let errorMessage = `${title} could not be created`;

    if (this.duplicateData) {
      successMessage = `${title} duplicated successfully`;
      errorMessage = `${title} could not be duplicated`;
    } else if (this.id) {
      successMessage = `${title} updated successfully`;
      errorMessage = `${title} could not be updated`;
    }

    if (targeting_id) {
      let data = JSON.parse(sessionStorage.getItem('wizardProcessed'));

      if (data['targetingJSON']) {
        await this.service.patchLineItem(targeting_id, data['targetingJSON']).toPromise();
        this.utilService.setToast(successMessage, 'success');
        this.dataShare.setLoaderState({ loading: false });

        if (createAnother) {
          // this.dataShare.toggleWizardState({ 'open': true, 'id': null, 'type': this.pageName, 'title': this.wizardTitle, 'createAnother': true, 'customDisplayData': false });
        } else {
          let activeUrl: string, urlId: string;
          [activeUrl, urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);

          if (!this.tabConfig.redirectionURL || (this.tabConfig.metaData && this.tabConfig.metaData.nonRedirectionRoutes 
            && this.tabConfig.metaData.nonRedirectionRoutes.includes(activeUrl)) || (this.id && !this.duplicateData)) {
            this.dataShare.setReloadtargeting(true);
            this.dataShare.toggleReloadDatatable(true);
            this.dataShare.toggleReloadTabCount(true);
            this.dataShare.setPageReload(true);
          } else if (this.tabConfig.redirectionURL) {
            this.router.navigateByUrl(this.tabConfig.redirectionURL + id);
          }

          this.ngOnDestroy();
        }
      } else {
        this.ngOnDestroy();
      }
    } else {
      this.utilService.setToast(errorMessage, 'error');
      this.dataShare.setLoaderState({ loading: false });
      this.ngOnDestroy();
    }
  }

  setSummaryData() {
    this.metaData = JSON.parse(sessionStorage.getItem('wizard'));
    this.setTargetingData();
  }

  setTargetingData() {
    let data = JSON.parse(sessionStorage.getItem('wizard'));
    if (data?.targetingJSON) {
      this.targetingData = data['targetingJSON'];
    }
  }

  get getFormGroup() {
    if (this.tabConfig?.meta?.dynamicFormLoading && this.activeTab['formGroup'].includes(this.tabConfig.meta.dynamicFormLoading.formGroup)) {
      let dynamicFormLoading = this.tabConfig.meta.dynamicFormLoading;
      if (dynamicFormLoading.storageType && dynamicFormLoading.storageType === "sessionStorage") {
        let storageKey = JSON.parse(sessionStorage.getItem(dynamicFormLoading.storageKey));
        let formGroup = dynamicFormLoading.formGroup + '_' + storageKey[dynamicFormLoading.key].name.toLowerCase() + '_' + dynamicFormLoading.key.toLowerCase();
        this.activeTab['formGroup'] = formGroup.split(' ').join('_');
        return this.getDynamicFormName();
      } else {
        return this.getDynamicFormName();
      }
    } else {
      return this.getDynamicFormName();
    }
  }

  get header() {
    if (this.showSummary && this.headerKey && sessionStorage.getItem('wizard')) {
      let data = sessionStorage.getItem('wizard');
      return data[this.headerKey] ? data[this.headerKey] : '';
    } else {
      return '';
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(success: boolean, error: string, id: string) {
    let type = (this.duplicateData ? 'Duplicate' : (this.id ? 'Update' : 'Create'));
    let timeTaken = new Date().getTime() - this.activityStartTime;
    this.mixpanelService.wizardEvent(this.wizardTitle, type, success, error, id, timeTaken);
  }

  ngOnDestroy() {
    this.modalService.hide(12);
    sessionStorage.removeItem('wizard');
    sessionStorage.removeItem('wizardProcessed');
    sessionStorage.removeItem("fieldsProcessed");
    document.querySelector("body").style.overflow = "auto";
  }
}
