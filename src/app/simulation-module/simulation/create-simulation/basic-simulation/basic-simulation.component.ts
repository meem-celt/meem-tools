import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { Route, Router } from '@angular/router';
import { combineLatest, firstValueFrom, Observable, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-basic-simulation',
  templateUrl: './basic-simulation.component.html',
  styleUrls: ['./basic-simulation.component.scss']
})
export class BasicSimulationComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  @Input() buttonConfig;
  @Input() simulationTargetingData;
  @Input() simulationTargetingWizardProcessed;
  @Input() simulationDetailsData;
  @Input() id;
  @Input() isDisableClickOnTargeting;
  @Input() isOverallTargetingValid;
  pageName;
  filterTitle = 'Direct';
  formFields: any[];
  form: UntypedFormGroup;
  initialLoad = false;
  formConfig: any;
  wizardData;
  wizardTitle;
  wizardTabs;
  activeWizardTab;
  activeTab;
  targetingType;
  adServerData = [];
  submit = 0;
  targetSubmit = 0;
  isFormValid = false;
  isCreateEditSimulation = false;
  currentFormConfig;
  tabToBeSwitch;
  currentActiveIndex = 0;
  isSaveWizardData = false;
  forecastDimensions = [];
  dataManagedExternal = false;
  isTargetingUpdating = false;
  changeTypeListnerSubscriber: Subscription;
  changeDimensionListnerSubscriber: Subscription;
  changeServerListnerSubscriber: Subscription;
  isAutopopulatingDataInProcess = false;
  simulationFormDataToBeSaved;
  isSubmittingTargetingDataInProcess = false;
  isSwitchingTabInProcess = false;
  mixPanelData = {};
  currentAdServer;
  previousAdServerChange;
  prevDimensionChange;

  @Output() public getActiveFormTab = new EventEmitter<{}>();
  @Output() public targetingInfo = new EventEmitter<{}>();
  @Output() public submitTargeting = new EventEmitter<{}>();
  @Output() public enableClickOnTargeting = new EventEmitter<{}>();
  constructor(private dataShare: DataShareService,
    private utilService: UtilsService,
    private service: ApiService,
    private fieldCS: FieldControlService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private mixpanelService: MixpanelService) {
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnInit(): void {
    this.service.getAdServer('fields=id,name').subscribe(res => {
      if (res && res.results) {
        this.adServerData = res.results;
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.buttonConfig && changes.buttonConfig.currentValue !== undefined) {
      this.pageName = changes.buttonConfig.currentValue['formName'];
      this.getFormData();
    }
    if (changes && changes.simulationTargetingWizardProcessed && changes.simulationTargetingWizardProcessed.currentValue) {
      if (changes.simulationTargetingWizardProcessed.currentValue && this.isTargetingUpdating) {
        this.isTargetingUpdating = false;
        this.dataShare.toggleTargetingTabSelected({});
        this.switchBetweenTabs(this.activeWizardTab, this.currentActiveIndex);
      }
    }
    if (changes && changes.simulationTargetingData && changes.simulationTargetingData.currentValue) {
      if (changes.simulationTargetingData.currentValue && this.isCreateEditSimulation && this.isSubmittingTargetingDataInProcess) {
        let data = this.simulationFormDataToBeSaved;
        data['targeting_dict'] = changes.simulationTargetingData.currentValue;
        this.createUpdateSimulation(data);
      }
    }
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  getFormData() {
    this.form = this.fieldCS.toFormGroup([]);
    if (!this.initialLoad) {
      this.service.getTabConfiguration(this.pageName).subscribe(result => {
        if (Array.isArray(result) && result.length > 0) {
          this.initialLoad = true;
          this.wizardData = result;
          this.wizardTitle = result[0]['title'];
          this.wizardTabs = result[0].tab;
          const dimensions = async () => await this.getForecastDimensions();
          dimensions().then(value => {
            if (value) {
              this.forecastDimensions = value;
              this.switchBetweenTabs(this.wizardTabs[0], 0);
            }
          });
        }
      });
    }
  }

  switchBetweenTabs(tab, i) {
    if (tab) {
      this.activeWizardTab = this.wizardTabs[i];
      this.activeTab = this.wizardTabs[i].name;
      let wizardProcessed = JSON.parse(sessionStorage.getItem("simulationWizardProcessed"));
      let wizard = JSON.parse(sessionStorage.getItem("simulationWizard"));
      if (Object.keys(wizard).length === 0 && Object.keys(this.simulationTargetingData).length === 0) {
        if (this.activeWizardTab && this.activeWizardTab.meta && this.activeWizardTab.meta['setInitialData']) {
          this.setInitialData(this.activeWizardTab.meta['setInitialData'], wizard, wizardProcessed);
        }
      }
      if (wizard && !wizard['targetingJSON'] && this.simulationTargetingData) {
        wizard['targetingJSON'] = this.simulationTargetingData;
        wizardProcessed['targetingJSON'] = this.simulationTargetingWizardProcessed;
      }
      if (wizardProcessed && wizardProcessed['ad_server']) {
        if (wizardProcessed['ad_server'] === 'GAM') {
          wizard['server'] = { "name": "DFP" };
          wizardProcessed['server'] = "DFP";
        } else {
          wizard['server'] = { "name": wizardProcessed['ad_server'] };
          wizardProcessed['server'] = wizardProcessed['ad_server'];
        }
      }
      this.currentAdServer = wizardProcessed?.['server'] ? wizardProcessed['server'] : '';
      this.setSessionStorage(wizard, wizardProcessed);
      this.simulationDetailsData = wizard;

      let targetingInfo = {
        'targetingType': this.activeWizardTab && this.activeWizardTab.controlType && this.activeWizardTab.controlType === 'targetingComponent' ? this.targetingType : '',
        'activeWizardTab': this.activeWizardTab && this.activeWizardTab.controlType && this.activeWizardTab.controlType === 'targetingComponent' ? this.activeWizardTab : '',
        'isTargetingComponent': this.activeWizardTab && this.activeWizardTab.controlType && this.activeWizardTab.controlType === 'targetingComponent' ? true : false
      }
      if (this.activeWizardTab && this.activeWizardTab.controlType && this.activeWizardTab.controlType !== 'targetingComponent') {
        this.isSwitchingTabInProcess = true;
      }
      this.targetingInfo.emit(targetingInfo);
      this.initialLoad = true;
      this.submit += 1;
      this.dataShare.setLoaderState({ loading: false });
      this.getActiveFormTab.emit(this.activeWizardTab);
    }
  }

  setInitialData(metaData, wizard, wizardProcessed) {
    if (metaData && Object.keys(metaData).length > 0) {
      Object.keys(metaData).forEach(metaKey => {
        Object.keys(metaData)
        wizard[metaKey] = wizardProcessed[metaKey] = metaData[metaKey];
      });
    }
  }

  saveProcessedData(data) {
    if (data) {
      if (this.isCreateEditSimulation) {
        this.mixPanelData = {};
        if (data['dimension'] === 'Inventory') {
          data['dimension'] = data['lineItem'] ? 'LineItem' : 'Custom';
          data['goal'] = null;
        } else if (data['dimension'] === 'Goal') {
          data['dimension'] = data['goal'] ? 'Goal' : 'Custom';
          data['lineItem'] = null;
        }
        this.mixPanelData['entity'] = data['dimension'] === 'Goal' ? data['campaign'] ? 'Campaign Simulation' : 'Goal Simulation' : 'Inventory Simulation';
        this.mixPanelData['server'] = data['ad_server'];
        data['dimension'] = this.forecastDimensions.filter(el => (el.name).toLowerCase() === (data['dimension']).toLowerCase())[0] ? this.forecastDimensions.filter(el => (el.name).toLowerCase() === (data['dimension']).toLowerCase())[0]['id'] : null;
        if (data['dimension']) {
          const adServer = this.adServerData.filter(el => (el.name).toLowerCase() === (data['ad_server']).toLowerCase());
          if (adServer && adServer[0]) {
            data['ad_server'] = adServer[0]['id'] ? adServer[0]['id'] : '';
          } else {
            if (data['ad_server'] === 'GAM') {
              data['ad_server'] = this.adServerData.filter(el => el.name === 'DFP')[0] ? this.adServerData.filter(el => el.name === 'DFP')[0]['id'] : 1;
            }
          }

          if (data['startDate']) {
            data['date'] = data['startDate'].split(',')[0];
          }

          if (data['targetingJSON']) {
            delete data['targetingJSON'];
          }

          if (this.activeWizardTab && this.activeWizardTab.controlType && this.activeWizardTab.controlType === 'targetingComponent') {
            this.simulationFormDataToBeSaved = data;
            this.isSubmittingTargetingDataInProcess = true;
          } else {
            data['targeting_dict'] = this.simulationTargetingData;
            this.createUpdateSimulation(data);
          }
        } else {
          this.utilService.setToast('Please configure dimension', 'error');
        }
      } else {
        if (this.isSaveWizardData) {
          sessionStorage.setItem("simulationWizardProcessed", JSON.stringify(data));
          this.switchBetweenTabs(this.tabToBeSwitch, this.currentActiveIndex);
          this.isSaveWizardData = false;
        }
      }
    }
  }

  createUpdateSimulation(data) {
    this.isSubmittingTargetingDataInProcess = false;
    let wizard = JSON.parse(sessionStorage.getItem("simulationWizard"));
    if (this.isCreateEditSimulation) {
      if (wizard) {
        const lookUpKey = wizard['ad_server'] + '_' + wizard['dimension'];
        if (this.wizardData?.[0]?.['meta']?.[lookUpKey] && this.wizardData[0]['meta'][lookUpKey]['excludeKeysFromSimulation']) {
          this.removeKeysFromTargetingDict(data, this.wizardData[0]['meta'][lookUpKey]['excludeKeysFromSimulation']);
        }
        if (this.wizardData?.[0]?.['meta']?.[lookUpKey] && this.wizardData[0]['meta'][lookUpKey]['excludeKeysFromSimulationTargeting']) {
          this.removeKeysFromTargetingDict(data['targeting_dict'], this.wizardData[0]['meta'][lookUpKey]['excludeKeysFromSimulationTargeting']);
        }
      }
      this.service.createSimulation(data).subscribe({ next: res => {
        this.isCreateEditSimulation = false;
        if (res && res.id) {
          let forecastParams = {};
          forecastParams['targeting_dict'] = res && res['targeting_dict'] ? res['targeting_dict'] : {};
          this.service.setSimulationForecastTargeting(res.id, forecastParams).subscribe();
          this.mixpanelWidgetEvent(true, res.id);
        }
        if (res && (res.status === 'success' || res.status === 'Success' || res.status === 'SUCCESS')) {
          this.utilService.setToasterHTML('success', 'Generating Simulation', 'Dismiss');
        }

        if (res && (res.status === 'queued' || res.status === 'Queued' || res.status === 'QUEUED')) {
          this.utilService.setToasterHTML('generating', 'Generating Simulation', 'Dismiss');
        }
        const currentTabOnLoad = wizard['dimension'] === 'Campaign' ? 'Goal' : wizard['dimension'];
        this.router.navigate(['/simulation'], { state: { currentTabOnLoad: currentTabOnLoad } });
      }, error: err => {
        this.isCreateEditSimulation = false;
        this.mixpanelWidgetEvent(false);
      }});
    }
  }

  submitForm(ev) {
    if (ev) {
      if (this.simulationTargetingData) {
        ev['targetingJSON'] = this.simulationTargetingData;
      }
      sessionStorage.setItem("simulationWizard", JSON.stringify(ev));
    }
  }

  checkIfFormValid($event) {
    this.isFormValid = $event;
    if (this.isSwitchingTabInProcess) { this.isSwitchingTabInProcess = false; }
  }

  onSubmit() {
    this.isCreateEditSimulation = true;
    this.submitTargeting.emit(true);
    if (this.activeWizardTab && this.activeWizardTab.controlType && this.activeWizardTab.controlType === 'targetingComponent') {
      let wizardProcessed = JSON.parse(sessionStorage.getItem("simulationWizardProcessed"));
      this.saveProcessedData(wizardProcessed);
    } else {
      this.submit += 1;
    }
  }

  updateDataOnTabsSwitch(prevWizardTab, currentActiveWizard, i) {
    if (prevWizardTab && prevWizardTab.controlType) {
      switch (prevWizardTab.controlType) {
        case ('targetingComponent'):
          this.targetSubmit += 1;
          this.submitTargeting.emit(this.targetSubmit);
          this.tabToBeSwitch = currentActiveWizard;
          this.currentActiveIndex = i;
          this.isTargetingUpdating = true;
          this.dataShare.setLoaderState({ loading: true, loaderPosition: 23 });
          return;
        default:
          this.submit += 1;
          this.isSaveWizardData = true;
          this.tabToBeSwitch = currentActiveWizard;
          this.currentActiveIndex = i;
          return;
      }
    }
  }

  resetFormData(wizard, wizardProcessed, lookUpKey, change, serverValue) {
    const serverMapping = this.currentFormConfig?.meta?.['checkForChangeInServer']?.['serverMapping'] ? this.currentFormConfig.meta['checkForChangeInServer']['serverMapping'] : {};
    wizard[lookUpKey] = wizardProcessed[lookUpKey] = change[0];
    wizard['server'] = { "name": serverMapping[serverValue] };
    wizardProcessed['server'] = serverMapping[serverValue];
    wizard['targetingJSON'] = wizardProcessed['targetingJSON'] = {};
    this.simulationDetailsData = wizard;
    this.dataManagedExternal = true;
    let targetingInfo = { 'targetingData': {}, 'targetingProcessedData': {} };
    this.targetingInfo.emit(targetingInfo);
    this.setSessionStorage(wizard, wizardProcessed);
    this.dataShare.toggleSimulationTargetingData({});
  }

  outputFormListener(event) {
    if (this.currentFormConfig && this.currentFormConfig.meta && this.currentFormConfig.meta['setValueBasedOnKeysValue']) {
      const lookUpKeys = this.currentFormConfig.meta['setValueBasedOnKeysValue']['lookUpKeys'];
      const lookUpKey = this.currentFormConfig.meta['setValueBasedOnKeysValue']['key'];
      let isListnerFormValid = true;
      if (lookUpKeys?.length) {
        let lookUpkeysChangeListner: Observable<any>[] = [];
        lookUpKeys.forEach((field: string) => {
          if (field && event?.controls?.[field]) {
            lookUpkeysChangeListner.push(event.controls[field].valueChanges);
          }
        });
        lookUpKeys.some(el => {
          if (el && event && event.controls && !event.controls.hasOwnProperty(el)) {
            isListnerFormValid = false;
            return isListnerFormValid;
          }
        });
        if (event && isListnerFormValid) {
          this.changeTypeListnerSubscriber = combineLatest(lookUpkeysChangeListner)
            .pipe(debounceTime(500))
            .subscribe(async (change) => {
              if (change) {
                let wizardProcessed = JSON.parse(sessionStorage.getItem("simulationWizardProcessed"));
                let wizard = JSON.parse(sessionStorage.getItem("simulationWizard"));
                let isChangeDataValid = true;
                change.some(el => { if (!el) { isChangeDataValid = false; return isChangeDataValid } });
                if (change && change[0] && change[0].hasOwnProperty("id") && (wizardProcessed[lookUpKey] !== change[0]['id']) && Object.keys(change[0]).length === 2) {
                  const params = this.currentFormConfig?.meta?.['setValueBasedOnKeysValue']['fieldParams'] ? { 'fields': this.currentFormConfig.meta['setValueBasedOnKeysValue']['fieldParams'] } : {};
                  if (this.currentFormConfig?.meta?.['setValueBasedOnKeysValue']['checkForServerParam']) {
                    let checkForServerParamsMeta = this.currentFormConfig.meta['setValueBasedOnKeysValue']['checkForServerParam'];
                    if (checkForServerParamsMeta['lookUpKey'] && event.controls[checkForServerParamsMeta['lookUpKey']]) {
                      let value = event.controls[checkForServerParamsMeta['lookUpKey']].value;
                      if (value && checkForServerParamsMeta['key']) {
                        const serverValue = this.adServerData.filter(el => {
                          if (value === 'GAM') {
                            return el.name === 'DFP';
                          } else {
                            return el.name === value;
                          }
                        })[0];
                        params[checkForServerParamsMeta['key']] = serverValue && serverValue['id'] ? serverValue['id'] : '';
                      }
                    }
                  };
                  const url = this.currentFormConfig.meta['setValueBasedOnKeysValue']['url'];
                  this.setLoader();
                  this.service.getBaseURL(url + change[0]['id'] + '/?' + this.service.toQueryParams(params) + '&depth=1&show_all_fields=true&get_raw_processed=true').subscribe({ next: res => {
                    if (res) {
                      let formattedResult = {};
                      const targeting = async () => await this.getLineItemTargeting(change[0]['id'], wizardProcessed['dimension']);
                      targeting().then(targetingData => {
                        if (this.currentFormConfig?.meta?.['setValueBasedOnKeysValue']['mappingKeys']) {
                          let mappingObj = this.currentFormConfig.meta['setValueBasedOnKeysValue']['mappingKeys'];
                          if (mappingObj && typeof (mappingObj) === 'object' && Object.keys(mappingObj).length > 0) {
                            let newMappingObj = Utility.renameKeyWithNewName(mappingObj, res);
                            res = { ...res, ...newMappingObj };
                            Object.keys(mappingObj).forEach(key => {
                              delete res[key];
                            });
                          }
                        }
                        const isDisableTargetingOnUpdate = this.currentFormConfig.meta['setValueBasedOnKeysValue']['isDisableTargetingOnUpdate'] ? true : false;
                        formattedResult = { ...formattedResult, ...res };
                        delete formattedResult['id'];
                        wizard = { ...wizard, ...formattedResult };
                        wizardProcessed = { ...wizardProcessed, ...formattedResult };
                        this.simulationDetailsData = wizard;
                        if (targetingData['lineItemDetails']) {
                          let targetingInfo = { 'targetingData': targetingData['lineItemDetails'], 'targetingProcessedData': targetingData['lineItemDetails'], 'isDisableClickOnTargeting': isDisableTargetingOnUpdate };
                          this.targetingInfo.emit(targetingInfo);
                          wizard['targetingJSON'] = targetingData['lineItemDetails'];
                          wizardProcessed['targetingJSON'] = targetingData['lineItemDetails'];
                        } else {
                          if (wizard && wizard['targetingJSON'] && wizard['targetingJSON']) {
                            let targetingInfo = { 'targetingData': wizard['targetingJSON'], 'targetingProcessedData': wizard['targetingJSON'], 'isDisableClickOnTargeting': isDisableTargetingOnUpdate };
                            this.targetingInfo.emit(targetingInfo);
                          }
                        }
                        this.dataManagedExternal = true;
                        this.setSessionStorage(wizard, wizardProcessed);
                        this.disableKeysOnUpdate(event);
                        this.disableLoader();
                      }, err => {
                        this.disableLoader();
                      });
                    }
                  }, error: err => {
                    this.disableLoader();
                  }});
                } else {
                  if (change && change[0] && change[0]['id'] && Object.keys(change[0]).length === 2) {
                    this.disableKeysOnUpdate(event);
                  } else {
                    if (change && change[0] === null && !this.id) {
                      this.enableClickOnTargeting.emit(false);
                    }
                  }
                }
              }
            });
        }
      }
    }

    // look for change in dimension field
    if (this.currentFormConfig && this.currentFormConfig.meta && this.currentFormConfig.meta['checkForChangeInValue']) {
      const lookUpKeys = this.currentFormConfig.meta['checkForChangeInValue']['lookUpKeys'];
      const lookUpKey = this.currentFormConfig.meta['checkForChangeInValue']['key'];
      let isListnerFormValid = true;
      if (lookUpKeys?.length) {
        let lookUpkeysChangeListner: Observable<any>[] = [];
        lookUpKeys.forEach((field: string) => {
          if (field && event?.controls?.[field]) {
            lookUpkeysChangeListner.push(event.controls[field].valueChanges);
          }
        });
        lookUpKeys.some(el => {
          if (el && event && event.controls && !event.controls.hasOwnProperty(el)) {
            isListnerFormValid = false;
            return isListnerFormValid;
          }
        });
        if (event && isListnerFormValid) {
          this.changeDimensionListnerSubscriber = combineLatest(lookUpkeysChangeListner)
            .pipe(debounceTime(100))
            .subscribe(async (change) => {
              if (change) {
                let wizardProcessed = JSON.parse(sessionStorage.getItem("simulationWizardProcessed"));
                let wizard = JSON.parse(sessionStorage.getItem("simulationWizard"));
                let isChangeDataValid = true;
                change.some(el => { if (!el) { isChangeDataValid = false; return isChangeDataValid } });
                if (change && change[0] && wizardProcessed && (wizardProcessed[lookUpKey] !== change[0]) && this.currentFormConfig?.meta && this.prevDimensionChange !== change[0]) {
                  this.prevDimensionChange = change[0];
                  let resetFields = this.currentFormConfig.meta['checkForChangeInValue']['resetFields'];
                  if (resetFields) {
                    resetFields.forEach(async (field, index) => {
                      if (wizard?.[field]) {
                        await delete wizard[field];
                      }
                      if (wizardProcessed?.[field]) {
                        await delete wizardProcessed[field];
                      }
                      if (index === resetFields.length - 1) {
                        const serverKey = this.currentFormConfig.meta['checkForChangeInValue']['serverKey'];
                        wizard[serverKey] = wizardProcessed[serverKey] = wizardProcessed[serverKey];
                        this.resetFormData(wizard, wizardProcessed, lookUpKey, change, wizardProcessed[serverKey]);
                      }
                    });
                  }
                }
              }
            });
        }
      }
    }

    //look For change in ad Server 
    if (this.currentFormConfig && this.currentFormConfig.meta && this.currentFormConfig.meta['checkForChangeInServer']) {
      const lookUpKeys = this.currentFormConfig.meta['checkForChangeInServer']['lookUpKeys'];
      const lookUpKey = this.currentFormConfig.meta['checkForChangeInServer']['key'];
      let isListnerFormValid = true;
      if (lookUpKeys?.length) {
        let lookUpkeysChangeListner: Observable<any>[] = [];
        lookUpKeys.forEach((field: string) => {
          if (field && event?.controls?.[field]) {
            lookUpkeysChangeListner.push(event.controls[field].valueChanges);
          }
        });
        lookUpKeys.some(el => {
          if (el && event && event.controls && !event.controls.hasOwnProperty(el)) {
            isListnerFormValid = false;
            return isListnerFormValid;
          }
        });
        if (event && isListnerFormValid) {
          this.changeServerListnerSubscriber = this.changeDimensionListnerSubscriber = combineLatest(lookUpkeysChangeListner)
            .pipe(debounceTime(100))
            .subscribe(async (change) => {
              if (change) {
                let wizardProcessed = JSON.parse(sessionStorage.getItem("simulationWizardProcessed"));
                let wizard = JSON.parse(sessionStorage.getItem("simulationWizard"));
                let isChangeDataValid = true;
                change.some(el => { if (!el) { isChangeDataValid = false; return isChangeDataValid } });
                if (change && change[0] && (wizardProcessed && wizardProcessed[lookUpKey] !== change[0] && this.previousAdServerChange !== change[0])) {
                  this.previousAdServerChange = change[0];
                  wizard = wizardProcessed = {};
                  wizard[lookUpKey] = wizardProcessed[lookUpKey] = change[0];
                  const dimensionKey = this.currentFormConfig?.meta?.['checkForChangeInServer']?.['dimensionKey'] ? this.currentFormConfig.meta['checkForChangeInServer']['dimensionKey'] : '';
                  const defaultDimensionMapping = this.currentFormConfig?.meta?.['checkForChangeInServer']?.['defaultDimension'] ? this.currentFormConfig.meta['checkForChangeInServer']['defaultDimension'] : {};
                  if (defaultDimensionMapping && dimensionKey && wizard?.[lookUpKey]) {
                    wizard[dimensionKey] = wizardProcessed[dimensionKey] = defaultDimensionMapping[wizard[lookUpKey]];
                  }
                  this.resetFormData(wizard, wizardProcessed, lookUpKey, change, wizard[lookUpKey]);
                }
              }
            });
        }
      }
    }
  }

  setSessionStorage(wizard, wizardProcessed) {
    sessionStorage.setItem("simulationWizard", JSON.stringify(wizard));
    sessionStorage.setItem("simulationWizardProcessed", JSON.stringify(wizardProcessed));
  }

  async getForecastDimensions() {
    let forecastingDimensions = [];
    let params = { 'fields': 'id,name' };
    await firstValueFrom(this.service.getForecastingDimension(this.service.toQueryParams(params))).then(res => {
      if (res && res.results) {
        forecastingDimensions = res.results;
        return forecastingDimensions;
      };
    });
    return forecastingDimensions;
  }

  async getLineItemTargeting(id, dimension) {
    let lineItemTargeting = {};
    if (dimension === 'Inventory') {
      await firstValueFrom(this.service.getTargetingTabLineItemDetails(id)).then(res => {
        if (res) {
          lineItemTargeting = res;
        }
      });
    }
    return lineItemTargeting;
  }

  async getGoalTargetingData(event, updateDataKey, url, wizardProcessed) {
    let goalTargeting = {};
    if (wizardProcessed && wizardProcessed['targetingJSON']) {
      if (event && event.controls && event.controls[updateDataKey] && event.controls[updateDataKey].value
        && (event.controls[updateDataKey].value).hasOwnProperty("id") && url) {
        const params = this.currentFormConfig.meta['checkForChangeInServer']['fieldParams'] ? { 'fields': this.currentFormConfig.meta['checkForChangeInServer']['fieldParams'] } : {};
        await firstValueFrom(this.service.getBaseURL(url + event.controls[updateDataKey].value['id'] + '/?' + this.service.toQueryParams(params))).then(res => {
          goalTargeting = res['targetingJSON'];
          return goalTargeting;
        });
      }
    }
    return goalTargeting;
  }

  removeKeysFromTargetingDict(dict, removeKeysArr = []) {
    removeKeysArr.map(key => {
      if (dict[key]) {
        delete dict[key];
      }
    });
  }

  disableKeysOnUpdate(event) {
    if (this.currentFormConfig.meta['setValueBasedOnKeysValue']['disableOnUpdateKeys']) {
      const disableOnUpdateKeys = this.currentFormConfig.meta['setValueBasedOnKeysValue']['disableOnUpdateKeys'];
      disableOnUpdateKeys.filter(key => {
        if (key && event && event.controls && event.controls[key]) { event.controls[key].disable(); }
      });
    }
  }

  setLoader() {
    this.isAutopopulatingDataInProcess = true;
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 23 });
  }

  disableLoader() {
    this.isAutopopulatingDataInProcess = false;
    this.dataShare.setLoaderState({ loading: false });
  }

  setTargetingAsInvalid(isTargetingInValid) {
    isTargetingInValid = true;
    return isTargetingInValid;
  }

  checkIfTargetingValid() {
    let isTargetingInValid = false;
    if (this.wizardData && this.wizardData[0] && this.wizardData[0]['meta']) {
      if (this.wizardData[0].meta['checkValidityForTargeting']) {
        if (this.activeWizardTab && this.activeWizardTab.controlType && this.activeWizardTab.controlType === 'targetingComponent') {
          if (!this.isOverallTargetingValid) {
            return this.setTargetingAsInvalid(isTargetingInValid);
          }
        } else {
          if (this.simulationTargetingData && Object.keys(this.simulationTargetingData).length === 0) {
            return this.setTargetingAsInvalid(isTargetingInValid);
          } else {
            if (this.simulationTargetingData.includedTargetingPresets && this.simulationTargetingData.excludedTargetingPresets) {
              if (this.simulationTargetingData.includedTargetingPresets.length === 0 && this.simulationTargetingData.excludedTargetingPresets.length === 0) {
                return this.setTargetingAsInvalid(isTargetingInValid);
              }
            } else {
              let isValid = false;
              Object.keys(this.simulationTargetingData).some(key => {
                if (key !== 'frequencyCapping' && key !== 'frequencyTargeting')
                  Object.values(this.simulationTargetingData[key]).some(el => {
                    if (el && (Array.isArray(el) && el.length > 0) ||
                      (typeof (el) === 'object') && Object.values(el).length > 0) {
                      isValid = true;
                      return isValid;
                    }
                  });
              });
              if (!isValid) {
                return this.setTargetingAsInvalid(isTargetingInValid);
              }
            }
          }
        }
      }
    }
    return isTargetingInValid;
  }

  checkIfDateRangeValid() {
    let isFormValid = false;
    if (this.currentFormConfig && this.currentFormConfig && this.currentFormConfig['meta']) {
      if (this.currentFormConfig.meta['checkValidityForDateRange']) {
        let wizard = JSON.parse(sessionStorage.getItem("simulationWizard"));
        const lookUpkey = this.currentFormConfig.meta['checkValidityForDateRange']['lookUpKey'];
        if (lookUpkey && wizard && wizard[lookUpkey]) {
          if (new Date().getTime() - new Date(wizard[lookUpkey]).getTime() >= 0) {
            isFormValid = true;
            return isFormValid;
          }
        }
      }
    }
    return isFormValid;
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(isSucess, id?) {
    if (this.mixPanelData && this.mixPanelData['entity']) {
      this.mixpanelService.simulationEvent(this.mixPanelData['entity'], this.mixPanelData['server'], isSucess, id ? id.toString() : '');
      this.mixPanelData = {};
    }
  }

  ngOnDestroy() {
    if (this.changeTypeListnerSubscriber) { this.changeTypeListnerSubscriber.unsubscribe(); }
    if (this.changeDimensionListnerSubscriber) { this.changeDimensionListnerSubscriber.unsubscribe(); }
    if (this.changeServerListnerSubscriber) { this.changeServerListnerSubscriber.unsubscribe(); }
    if (this.mixPanelData) { this.mixPanelData = {} };
  }
} 
