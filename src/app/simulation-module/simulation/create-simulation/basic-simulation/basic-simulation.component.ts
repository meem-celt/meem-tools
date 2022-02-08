import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Route, Router } from '@angular/router';
import { combineLatest, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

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
  pageName;
  filterTitle = 'Direct';
  formFields: any[];
  form: FormGroup;
  initialLoad = false;
  isReset = false;
  params: any;
  formConfig: any;
  wizardData;
  wizardTitle;
  wizardTabs;
  activeWizardTab;
  activeTab;
  targetingType;
  adServerData = [];
  submit = false;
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

  @Output() public getActiveFormTab = new EventEmitter<{}>();
  @Output() public targetingInfo = new EventEmitter<{}>();
  @Output() public submitTargeting = new EventEmitter<{}>();
  constructor(private dataShare: DataShareService,
    private utilService: UtilsService,
    private service: ApiService,
    private fieldCS: FieldControlService,
    private cdr: ChangeDetectorRef,
    private router: Router) {
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnInit(): void {
    const params = {}
    this.service.getAdServer(this.service.toQueryParams({ 'fields': 'id,name' })).subscribe(res => {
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
        this.switchBetweenTabs(this.activeWizardTab, this.currentActiveIndex);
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
          this.wizardTabs = result[0].ta        //}, 2000);b;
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
      sessionStorage.setItem("simulationWizard", JSON.stringify(wizard));
      sessionStorage.setItem("simulationWizardProcessed", JSON.stringify(wizardProcessed));
      this.simulationDetailsData = wizard;

      let targetingInfo = {
        'targetingType': this.activeWizardTab && this.activeWizardTab.controlType && this.activeWizardTab.controlType === 'targetingComponent' ? this.targetingType : '',
        'activeWizardTab': this.activeWizardTab && this.activeWizardTab.controlType && this.activeWizardTab.controlType === 'targetingComponent' ? this.activeWizardTab : '',
        'isTargetingComponent': this.activeWizardTab && this.activeWizardTab.controlType && this.activeWizardTab.controlType === 'targetingComponent' ? true : false
      }
      this.targetingInfo.emit(targetingInfo);
      this.initialLoad = true;
      this.submit = false;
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
        if (data['dimension'] === 'Inventory') {
          data['dimension'] = 'LineItem';
          data['goal'] = null;
        } else if (data['dimension'] === 'Goal') {
          data['lineItem'] = null;
        }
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

          let wizard = JSON.parse(sessionStorage.getItem("simulationWizard"));
          data['targeting_dict'] = this.simulationTargetingData;
          this.removeKeysFromTargetingDict(data['targeting_dict']);
          this.service.createSimulation(data).subscribe(res => {
            this.isCreateEditSimulation = false;
            if (res && res.id) {
              let forecastParams = {};
              let wizardProcessed = JSON.parse(sessionStorage.getItem("simulationWizardProcessed"));
              forecastParams['targeting_dict'] = wizardProcessed && wizardProcessed['targetingJSON'] ? wizardProcessed['targetingJSON'] : {};
              this.service.setSimulationForecastTargeting(res.id, forecastParams).subscribe(result => { });
            }
            if (res && (res.status === 'success' || res.status === 'Success' || res.status === 'SUCCESS')) {
              this.utilService.setToasterHTML('success', 'Generating Simulation', 'Dismiss');
            }

            if (res && (res.status === 'queued' || res.status === 'Queued' || res.status === 'QUEUED')) {
              this.utilService.setToasterHTML('generating', 'Generating Simulation', 'Dismiss');
            }
            this.router.navigate(['/simulation'], { state: { currentTabOnLoad: wizard['dimension'] } });
          }, err => {
            this.isCreateEditSimulation = false;
          });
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

  submitForm(ev) {
    if (ev) {
      sessionStorage.setItem("simulationWizard", JSON.stringify(ev));
    }
  }

  checkIfFormValid($event) {
    this.isFormValid = $event;
  }

  onSubmit() {
    this.isCreateEditSimulation = true;
    this.submitTargeting.emit(true);
    if (this.activeWizardTab && this.activeWizardTab.controlType && this.activeWizardTab.controlType === 'targetingComponent') {
      let wizardProcessed = JSON.parse(sessionStorage.getItem("simulationWizardProcessed"));
      this.saveProcessedData(wizardProcessed);
    } else {
      this.submit = true;
    }
  }

  updateDataOnTabsSwitch(prevWizardTab, currentActiveWizard, i) {
    if (prevWizardTab && prevWizardTab.controlType) {
      switch (prevWizardTab.controlType) {
        case ('targetingComponent'):
          this.submitTargeting.emit(true);
          this.tabToBeSwitch = currentActiveWizard;
          this.currentActiveIndex = i;
          this.isTargetingUpdating = true;
          this.dataShare.setLoaderState({ loading: true, loaderPosition: 25 });
          return;
        default:
          this.submit = true;
          this.isSaveWizardData = true;
          this.tabToBeSwitch = currentActiveWizard;
          this.currentActiveIndex = i;
          return;
      }
    }
  }

  outputFormListener(event) {
    if (this.currentFormConfig && this.currentFormConfig.meta && this.currentFormConfig.meta['setValueBasedOnKeysValue']) {
      const lookUpKeys = this.currentFormConfig.meta['setValueBasedOnKeysValue']['lookUpKeys'];
      const lookUpKey = this.currentFormConfig.meta['setValueBasedOnKeysValue']['key'];
      let isListnerFormValid = true;
      if (lookUpKeys && lookUpKeys.length > 0) {
        let lookUpkeysChangeListner = [];
        lookUpkeysChangeListner = lookUpKeys.map(el => { if (el && event && event.controls && event.controls[el]) { return event.controls[el].valueChanges.pipe() } });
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
                  const params = this.currentFormConfig.meta['setValueBasedOnKeysValue']['fieldParams'] ? { 'fields': this.currentFormConfig.meta['setValueBasedOnKeysValue']['fieldParams'] } : {};
                  if (this.currentFormConfig.meta['setValueBasedOnKeysValue']['checkForServerParam']) {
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
                  this.service.getBaseURL(url + change[0]['id'] + '/?' + this.service.toQueryParams(params) + '&depth=1&show_all_fields=true&get_raw_processed=true').subscribe(res => {
                    if (res) {
                      let formattedResult = {};
                      const targeting = async () => await this.getLineItemTargeting(change[0]['id'], wizardProcessed['dimension']);
                      targeting().then(targetingData => {
                        if (this.currentFormConfig.meta['setValueBasedOnKeysValue']['mappingKeys']) {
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
                          let targetingInfo = { 'targetingData': targetingData['lineItemDetails'], 'targetingProcessedData': targetingData['lineItemDetails'], 'isDisableClickOnTargeting' : isDisableTargetingOnUpdate };
                          this.targetingInfo.emit(targetingInfo);
                          wizard['targetingJSON'] = targetingData['lineItemDetails'];
                          wizardProcessed['targetingJSON'] = targetingData['lineItemDetails'];
                        } else {
                          if (wizard && wizard['targetingJSON'] && wizard['targetingJSON']['raw']) {
                            let targetingInfo = { 'targetingData': wizard['targetingJSON']['raw'], 'targetingProcessedData': wizard['targetingJSON']['processed'], 'isDisableClickOnTargeting' : isDisableTargetingOnUpdate };
                            this.targetingInfo.emit(targetingInfo);
                            wizard['targetingJSON'] = wizard['targetingJSON']['raw'];
                            wizardProcessed['targetingJSON'] = wizardProcessed['targetingJSON']['processed'];
                          }
                        }
                        this.dataManagedExternal = true;
                        sessionStorage.setItem("simulationWizard", JSON.stringify(wizard));
                        sessionStorage.setItem("simulationWizardProcessed", JSON.stringify(wizardProcessed));
                        if (this.currentFormConfig.meta['setValueBasedOnKeysValue']['disableOnUpdateKeys']) {
                          const disableOnUpdateKeys = this.currentFormConfig.meta['setValueBasedOnKeysValue']['disableOnUpdateKeys'];
                          disableOnUpdateKeys.filter(key => {
                            if (key && event.controls && event.controls[key]) { event.controls[key].disable(); }
                          });
                        }
                      });
                    }
                  });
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
      if (lookUpKeys && lookUpKeys.length > 0) {
        let lookUpkeysChangeListner = [];
        lookUpkeysChangeListner = lookUpKeys.map(el => { if (el && event && event.controls && event.controls[el]) { return event.controls[el].valueChanges.pipe() } });
        lookUpKeys.some(el => {
          if (el && event && event.controls && !event.controls.hasOwnProperty(el)) {
            isListnerFormValid = false;
            return isListnerFormValid;
          }
        });
        if (event && isListnerFormValid) {
          this.changeDimensionListnerSubscriber = combineLatest(lookUpkeysChangeListner)
            .pipe(debounceTime(500))
            .subscribe(async (change) => {
              if (change) {
                let wizardProcessed = JSON.parse(sessionStorage.getItem("simulationWizardProcessed"));
                let wizard = JSON.parse(sessionStorage.getItem("simulationWizard"));
                let isChangeDataValid = true;
                change.some(el => { if (!el) { isChangeDataValid = false; return isChangeDataValid } });
                if (change && change[0] && (wizardProcessed[lookUpKey] !== change[0])) {
                  wizard = wizardProcessed = {};
                  const serverKey = this.currentFormConfig.meta['checkForChangeInValue']['serverKey'];
                  wizard[lookUpKey] = wizardProcessed[lookUpKey] = change[0];
                  wizard[serverKey] = wizardProcessed[serverKey] = this.currentFormConfig.meta['checkForChangeInValue']['defaultAdServer'];
                  wizard['server'] = { "name": this.currentFormConfig.meta['checkForChangeInValue']['defaultTargetingServer'] };
                  wizardProcessed['server'] = this.currentFormConfig.meta['checkForChangeInValue']['defaultTargetingServer'];
                  this.simulationDetailsData = wizard;
                  this.dataManagedExternal = true;
                  let targetingInfo = { 'targetingData': {}, 'targetingProcessedData': {} };
                  this.targetingInfo.emit(targetingInfo);
                  sessionStorage.setItem("simulationWizard", JSON.stringify(wizard));
                  sessionStorage.setItem("simulationWizardProcessed", JSON.stringify(wizardProcessed));
                }
              }
            });
        }
      }
    }
  }

  async getForecastDimensions() {
    let forecastingDimensions = [];
    let params = { 'fields': 'id,name' };
    await this.service.getForecastingDimension(this.service.toQueryParams(params)).toPromise().then(res => {
      if (res && res.results) {
        forecastingDimensions = res.results;
        return forecastingDimensions;
      };
    });
    return forecastingDimensions;
  }

  async getLineItemTargeting(id, dimension) {
    let lineItemtargeting = {};
    if (dimension === 'Inventory') {
      await this.service.getTargetingTabLineItemDetails(id).toPromise().then(res => {
        if (res) {
          lineItemtargeting = res;
        }
      });
    }
    return lineItemtargeting;
  }

  removeKeysFromTargetingDict(targeting_dict) {
    const removeKeys = ['id','lineItem','lineItemFrequencyCaps'];
    removeKeys.map(key => {
      if(targeting_dict[key]) {
        delete targeting_dict[key];
      }
    });
  }

  ngOnDestroy() {
    if(this.changeTypeListnerSubscriber) { this.changeTypeListnerSubscriber.unsubscribe(); }
    if(this.changeDimensionListnerSubscriber) { this.changeDimensionListnerSubscriber.unsubscribe(); }
  }
} 
