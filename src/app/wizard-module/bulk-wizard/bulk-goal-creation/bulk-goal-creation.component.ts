import { Component, Output, EventEmitter, Input, OnChanges, SimpleChanges, AfterViewInit, OnInit } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { BulkService } from '../../_service/bulkprocess.service';
import { WizardService } from '../../_service/wizard.service';
import { BulkWizardValidationService } from '../../_service/validation.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { BulkWizardUtility } from '../../_utils/bulk-wizard.utils';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'bulk-wizard-goal-creation',
  templateUrl: './bulk-goal-creation.component.html'
})
export class BulkGoalCreationComponent implements AfterViewInit, OnChanges, OnInit {
  @Output() valueUpdated = new EventEmitter<boolean>();
  @Output() isValid = new EventEmitter<boolean>();
  @Output() tabNotmoved = new EventEmitter<number>();
  @Output() overrideSubmitURL = new EventEmitter<string>();
  @Output() mixpanelTitle = new EventEmitter<string>();
  @Input() submit: number;
  @Input() tabConfig: any;
  @Input() tabID: number;
  @Input() changeTabFlag: number;
  @Input() lead: number;

  data: any = [];
  processedData: any = [];
  lineItemSelected = 0;
  swapLineItemSelected;
  lineItemChanged = 0;
  selectedGoalDelete = false;
  overrideTitle = "Goal";
  bulkOperationType: string;
  existingBulkOperationURL: string;
  title: string;
  adServer = undefined;
  selectedGoalIndex = undefined;
  existing = undefined;

  adServerFilters = "";

  allLineItemMeta: any;
  mappingConfigForLineItemMetaGoalTemplate = {};
  targetFormValues = [];
  goalDefaultDFP = [];
  validation: BulkWizardValidationService;
  validationReady = false;
  isAutoCreate = false;
  leadType: any;
  resetGoal = 0;
  existingEntityBulkOperationType = "";
  adMetricData = [];
  targetingFormValid = [];
  targetingLineItems = 0;
  currentGoalIndex = 1;
  dataLoaded = false;
  goalSubmit = 0;
  lineItemFirstLoadData = {};

  constructor(private api: ApiService,
    private utilService: UtilsService,
    private fieldCS: FieldControlService,
    private wizardService: WizardService,
    private mixpanelService: MixpanelService,
    private dataShare: DataShareService) { 
      this.dataShare.setLoaderState({ loading: true });
      this.validation = new BulkWizardValidationService(this.fieldCS, this.api, this.dataShare, this.wizardService);
    }

  ngOnInit() {
    const data = JSON.parse(sessionStorage.getItem("wizard"));

    if (data && data.hasOwnProperty('leadType') && data['leadType'].hasOwnProperty('name')) {
      this.setAdServerFilters(data['leadType']['name']);
      this.overridePageTitle(data['leadType']['name']);
      this.overrideType(data['leadType']['name']);
      this.leadType = data['leadType'];
      this.setGoalDefaultDFP();
    }
    this.dataShare.getBulkUploadValidationReady().subscribe(result => {
      if (result) {
        this.validationReady = true;
      }
    });
    if (this.tabConfig && this.tabConfig.meta && this.tabConfig.meta.title) {
      this.title = this.tabConfig.meta.title;
    }
  }

  ngAfterViewInit() {
    this.isValid.emit(true);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.submit && changes.submit.currentValue !== changes.submit.previousValue && !changes.submit.firstChange) {
      this.goalSubmit += 1;
    }
    if (changes.lead && changes.lead.currentValue) {
      this.lineItemMetaConfig();
      this.changeLeadDetection(changes.lead.currentValue);
    }
  }

  changeLeadDetection(leadId) {
    const data = JSON.parse(sessionStorage.getItem("wizard"));
    this.isAutoCreateGoals(data, leadId)
    if (data && data.hasOwnProperty('lineItems') && data['lineItems'].length > 0 && data['lineItems'][0].hasOwnProperty('id')) {
      this.loadData();
    } else {
      this.loadExistingData(leadId);
    }
  }

  isAutoCreateGoals(data, leadId) {
    this.loadGoalTemplateAndLineItemMeta(leadId);
    if (data.hasOwnProperty('is_autoCreate') && data['is_autoCreate']) {
      this.isAutoCreate = true;
    }
  }

  loadGoalTemplateAndLineItemMeta(leadId) {
    if (this.mappingConfigForLineItemMetaGoalTemplate) {
      let params = {};
      params['lead'] = leadId;
      params['fields'] = Object.keys(this.mappingConfigForLineItemMetaGoalTemplate).join(',');
      params['depth'] = 1;
      params['get_raw_processed'] = true;
      params['noPagination'] = true;
      this.api.getLineItemCore(this.api.toQueryParams(params)).subscribe(result => {
        if (result) {
          this.allLineItemMeta = result;
        }
      });
    } else {
      setTimeout(() => {
        this.loadGoalTemplateAndLineItemMeta(leadId);
      }, 50);
    }
  }

  setGoalDefaultDFP() {
    let params = {
      'fields': 'revenueType,roadBlockingType,roadblockingType,creativeRotationType,deliveryRateType,companionDeliveryOption,goalLimitType,leadType',
      'depth': 1,
      'noPagination': true
    }
    const defaultsDFPAPI = this.bulkOperationType === 'goal' ? 'campaignAdTargetDefaultsDFP' : 'proposal_lineitem_defaults_dfp';  
    this.api.getBaseURL(`core/${defaultsDFPAPI}/?`.concat(this.api.toQueryParams(params))).subscribe(result => {
      this.goalDefaultDFP = result;
    });
  }

  loadExistingData(leadID) {
    const data = JSON.parse(sessionStorage.getItem("wizard"));
    const processedData = JSON.parse(sessionStorage.getItem("wizardProcessed"));

    if (data && data['server'] && Array.isArray(data['server'])) {
      this.getAdMetricsData();
    }
    this.overridePageTitle(data['leadType']['name']);
    this.overrideType(data['leadType']['name']);
    this.overrideURL(data['leadType']['name']);
    // for existing goal merge params
    let extraParams = {};
    if (data && data.hasOwnProperty('existingEntityBulkOperation')) {
      if (data['existingEntityBulkOperation'].toString().toLowerCase() === 'merge') {
        extraParams['merge_targeting'] = true; 
        this.existingEntityBulkOperationType = "merge";
      } else if (data['existingEntityBulkOperation'].toString().toLowerCase() === 'replace') {
        extraParams['replace_targeting'] = true;
        this.existingEntityBulkOperationType = "replace";
      }
    }
    this.getLineItemMetaForAutoCreatingGoal();
    this.api.getBaseURL(eval(this.existingBulkOperationURL) + '?' + this.api.toQueryParams(extraParams)).subscribe({ next: result => {
      if (result && result.hasOwnProperty('raw') && result.hasOwnProperty('processed') 
        && Array.isArray(result['raw']) && result['raw'].length > 0  && Array.isArray(result['processed']) && result['processed'].length > 0) {
        this.firstLoad(result, data['leadType']['name'], data, processedData);
      } else {
        this.loadData();
      }
    }, error: error => {
      this.loadData();
    }});
  }

   validateLineItemTargets(lineItems) {
    lineItems.map(lineItem => {
      if (lineItem?.goals?.length > 0 || lineItem?.proposal_line_item?.length > 0) {
        let key = lineItem?.goals ? 'goals' : 'proposal_line_item';
        lineItem[key].map(async goal => {
          goal.formValidationStatus[1] = await this.wizardService.targetingValidation(goal, `targeting_goal_${goal['server']['name']}`);
        });
      }
    })
  }

  updateWizard() {
    let wizard = JSON.parse(sessionStorage.getItem("wizard"));
    let wizardProcessed = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    if (wizard?.lineItems?.length > 0 && wizardProcessed?.lineItems?.length > 0) {
      wizardProcessed.lineItems = this.updateWizardStatus(wizardProcessed.lineItems);
      wizard.lineItems = this.updateWizardStatus(wizard.lineItems);
      sessionStorage.setItem("wizard", JSON.stringify(wizard));
      sessionStorage.setItem("wizardProcessed", JSON.stringify(wizardProcessed));
      this.loadData();
    }
  }

  updateWizardStatus(data: any[]) {
    data.forEach(lineItem => {
      let key = lineItem?.goals ? 'goals' : 'proposal_line_item';
      lineItem?.[key].forEach(goal => {
        goal.formValidationStatus[1] = this.targetingFormValid.includes(goal.name) ? false : true;
      })
    })
    return data;
  }

  firstLoad(result, leadType, data, processedData) {
    if (this.allLineItemMeta && this.validationReady && (Object.keys(this.lineItemFirstLoadData).length > 0 || !this.isAutoCreate)) {
      result['raw'].map(lineItem => {
        let key = lineItem?.goals ? 'goals' : 'proposal_line_item';
        this.targetingLineItems += lineItem?.[key]?.length
      });
      this.processData(result['raw']).then(async output => {
        this.validateLineItemTargets(output);
        sessionStorage.setItem("wizard", JSON.stringify(Object.assign(data, { "lineItems": output })));
      });
      this.processData(result['processed'], true).then(output => {
        sessionStorage.setItem("wizardProcessed", JSON.stringify(Object.assign(processedData, { "lineItems": output })));
        setTimeout(() => {
          this.loadData();
        }, 500);
      });
    } else {
      setTimeout(() => {
        this.firstLoad(result, leadType, data, processedData);
      }, 500);
    }
  }

  setAdServerFilters(leadType) {
    if (this.tabConfig && this.tabConfig.hasOwnProperty('meta') && this.tabConfig.meta.hasOwnProperty('activeAdServers')
      && this.tabConfig.meta['activeAdServers'].hasOwnProperty(leadType)) {
      this.adServerFilters = this.tabConfig.meta['activeAdServers'][leadType];
    }
  }

  lineItemMetaConfig() {
    if (this.tabConfig && this.tabConfig.hasOwnProperty('meta') && this.tabConfig.meta.hasOwnProperty('lineItemMetaMapping')) {
      this.mappingConfigForLineItemMetaGoalTemplate = this.tabConfig.meta['lineItemMetaMapping'];
    }
  }

  overridePageTitle(leadType) {
    if (this.tabConfig && this.tabConfig.hasOwnProperty('meta') && this.tabConfig.meta.hasOwnProperty('overrideTitle')
      && this.tabConfig.meta['overrideTitle'].hasOwnProperty(leadType)) {
      this.overrideTitle = this.tabConfig.meta['overrideTitle'][leadType];
      this.title = "Add ".concat(this.overrideTitle);
      this.mixpanelTitle.emit('Bulk ' + this.overrideTitle);
      sessionStorage.setItem("bulkOperationType", this.overrideTitle);
    }
  }

  overrideType(leadType) {
    if (this.tabConfig && this.tabConfig.hasOwnProperty('meta') && this.tabConfig.meta.hasOwnProperty('overrideType')
      && this.tabConfig.meta['overrideType'].hasOwnProperty(leadType)) {
      this.bulkOperationType = this.tabConfig.meta['overrideType'][leadType]['type'];
      this.existingBulkOperationURL = this.tabConfig.meta['overrideType'][leadType]['existingURL'];
    }
  }

  overrideURL(leadType) {
    if (this.tabConfig && this.tabConfig.hasOwnProperty('meta') && this.tabConfig.meta.hasOwnProperty('overrideSubmitURL')
      && this.tabConfig.meta['overrideSubmitURL'].hasOwnProperty(leadType)) {
      const url = this.tabConfig.meta['overrideSubmitURL'][leadType];
      this.overrideSubmitURL.emit(url);
    }
  }

  loadData() {
    this.dataLoaded = true;
    const data = JSON.parse(sessionStorage.getItem("wizard"));
    const processedData = JSON.parse(sessionStorage.getItem("wizardProcessed"));

    if (data && data.hasOwnProperty('leadType') && data['leadType'].hasOwnProperty('name')) {
      this.setAdServerFilters(data['leadType']['name']);
      this.overridePageTitle(data['leadType']['name']);
      this.overrideType(data['leadType']['name']);
    }

    sessionStorage.setItem('clearCheck', this.bulkOperationType === 'goal' ? this.campaign() : this.proposal());

    if (data && data.hasOwnProperty('lineItems') && data['lineItems'].length > 0) {
      this.data = data['lineItems'];
      this.processedData = processedData['lineItems'];
      this.dataShare.setLoaderState({ loading: false });
    } else {
      if (data && data.hasOwnProperty('lead') && data['lead'].hasOwnProperty('id')) {
        const params = { 'fields': 'id,name,startDate,endDate,rate,quantity,value,discount', 'lead': data['lead']['id'], 'noPagination': true, ...(this.tabConfig?.meta?.params) };
        this.api.getLineItemCore(this.api.toQueryParams(params)).subscribe(result => {
          if (result) {
            this.data = JSON.parse(JSON.stringify(result));
            this.processedData = JSON.parse(JSON.stringify(result));
            this.data.forEach(element => {
              Object.assign(element, { 'goals': [] });
            });
            this.processedData.forEach(element => {
              Object.assign(element, { 'goals': [] });
            });
            Object.assign(data, { 'lineItems': this.data });
            Object.assign(processedData, { 'lineItems': this.processedData });
            this.dataShare.setLoaderState({ loading: false });
          }
        });
      }
    }
  }

  updateGoalSelected(event) {
    this.adServer = event['adserver'];
    this.selectedGoalIndex = event['index'];
    this.existing = event['existing'];
  }

  updateStorage(event) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    this.data.forEach(lineItem => {
      let key = lineItem?.goals ? 'goals' : 'proposal_line_item';
      lineItem?.[key].forEach(goal => {
        Object.keys(goal).forEach((k) => (!goal[k] && goal[k] !== false && goal[k] !== 0) && delete goal[k]);
      })
    })
    Object.assign(data, { 'lineItems': this.data });
    sessionStorage.setItem("wizard", JSON.stringify(data));
    this.updateStorageProcessed();
    if (this.swapLineItemSelected >= 0 && (this.lineItemSelected !== this.swapLineItemSelected)) {
      this.updateGoalSelected({ 'adserver': undefined, 'index': undefined });
      this.lineItemSelected = this.swapLineItemSelected;
    }
    if (event && (this.changeTabFlag === -1 || this.changeTabFlag === 1)) {
      setTimeout(() => {
        this.checkAllStatus();
      }, 200);
    } else {
      this.loadData();
    }
  }

  checkAllStatus() {
    let allGoals = [].concat.apply([], this.data.map(el => el.goals));
    let status = [...new Set(allGoals.map(el => el.formValidationStatus))];
    let validStatus = true;
    if (Array.isArray(status)) {
      status.forEach(state => { Array.isArray(state) && state.includes(false) ? validStatus = false : true });
    }
    if (validStatus || allGoals.length === 0 || this.changeTabFlag === -1) {
      this.tabNotmoved.emit(1 + this.changeTabFlag);
      this.valueUpdated.emit(true);
    } else {
      this.tabNotmoved.emit(1);
      this.isValid.emit(true);
      this.utilService.setToast('', { html: '<span class="icon2-failed" style="font-size: 14px;"><span class="path1"></span><span class="path2"></span><span class="path3"></span></span><span class="ms-2 d-color op5">Form is incomplete</span>' });
    }
  }

  updateStorageProcessed() {
    let processedData = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    Object.assign(processedData, { 'lineItems': this.processedData });
    sessionStorage.setItem("wizardProcessed", JSON.stringify(processedData));
  }

  lineItemSelection($event) {
    this.updateGoalSelected({ 'adserver': undefined, 'index': undefined });
    this.lineItemChanged += 1;
    this.swapLineItemSelected = $event;
  }

  campaign() {
    let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
    if (wizardData && wizardData.hasOwnProperty("campaigns")){
      return wizardData["campaigns"]['id'];
    }
    return null;
  }

  proposal() {
    let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
    if (wizardData && wizardData.hasOwnProperty("proposals")){
      return wizardData["proposals"]['id'];
    }
    return null;
  }

  getLineItemMetaForAutoCreatingGoal() {
    let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
    if (this.isAutoCreate) {
      const adServers = wizardData['server'];
      adServers.forEach(server => {
        let params = {
          'server_id': server.id,
          'fields': 'ad_server_defaults,ad_server_defaults_processed,id',
          'depth': 1,
          'get_raw_processed': true,
          'lead': wizardData['lead']['id'],
          'noPagination': true
        }
        let extraParamsFields: any;
        if (this.tabConfig['meta'].hasOwnProperty('lineItemDetailsExtraParams') && this.tabConfig['meta']['lineItemDetailsExtraParams'].hasOwnProperty(server.name)) {
          extraParamsFields = this.tabConfig['meta']['lineItemDetailsExtraParams'][server.name]
          params['fields'] = params.fields + "," + Object.keys(extraParamsFields);
        }
        lastValueFrom(this.api.getLineItemCore(this.api.toQueryParams(params))).then((result) => {
          if (result) {
            this.lineItemFirstLoadData[server.name] = result;
          }
        });
      });
    }
  }

  async processData(data, processed=false) {
    let output = [];
    let checkTypeMeta;
    let checkTypeMetaKey;
    let checkTypeMetaValues;
    let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
    for (let j = 0; j < data.length; j++) {
      let lineItemData;
      let temp = [];
      let entityData;
      if (this.tabConfig && this.tabConfig.hasOwnProperty('meta') && this.tabConfig.meta.hasOwnProperty('checkForLeadType')) {
        checkTypeMeta = this.tabConfig['meta']['checkForLeadType'];
        checkTypeMetaKey = this.tabConfig['meta']['checkForLeadType']['key'];
        checkTypeMetaValues = this.tabConfig['meta']['checkForLeadType']['values'];
        if(checkTypeMetaKey) {
          if(wizardData &&  wizardData[checkTypeMetaKey] && wizardData[checkTypeMetaKey]['name']) {
            entityData = checkTypeMetaValues[wizardData[checkTypeMetaKey]['name']] ? data[j][checkTypeMetaValues[wizardData[checkTypeMetaKey]['name']]] : data[j][checkTypeMetaValues['default']];
          }
        }
      }
      if (this.allLineItemMeta) {
        lineItemData = Utility.renameKeyWithNewName(this.mappingConfigForLineItemMetaGoalTemplate, this.allLineItemMeta.filter(el => el['id'] === data[j]['id'])[0]);    
        if (checkTypeMeta && checkTypeMeta['key'] && wizardData &&  wizardData[checkTypeMeta['key']] && wizardData[checkTypeMeta['key']]['name']) {
          if (checkTypeMetaValues[wizardData[checkTypeMetaKey]['name']]) {
            const extraLineItemMappingForProposal =  this.tabConfig.meta['extraLineItemMappingForProposal'];
            if (extraLineItemMappingForProposal && extraLineItemMappingForProposal['lineItemMetaMapping']) {
              let extraMappingData =  Utility.renameKeyWithNewName(extraLineItemMappingForProposal['lineItemMetaMapping'], this.allLineItemMeta.filter(el => el['id'] === data[j]['id'])[0]);
              Object.assign(lineItemData, extraMappingData);
            }
          }   
        }
        delete lineItemData['id'];
      }
      for (let k = 0; k < entityData.length; k++) {
        let el = entityData[k];
        Object.assign(el, { 'lineItem': data[j]['id'] });
        if (entityData.length === 1 && !el['is_pushed_to_adserver']) {
          if (el && el.hasOwnProperty('server') && Number.isInteger(el['server']['id']) &&
            lineItemData && lineItemData.hasOwnProperty('server') &&
            ((lineItemData['server'] && lineItemData['server']['id'] &&
              Number.isInteger(el['server']['id']) === Number.isInteger(lineItemData['server']['id']))
            ) || !lineItemData['server'])
            el = Object.assign(lineItemData, el);
        }
        temp.push(await this.validation.formValidataion(el, processed, BulkWizardUtility.getExtraFields(el, this.tabConfig, el?.['server']?.['name'] ? el['server']['name'] : '')));
      }
      if (this.isAutoCreate) {
        let goalNumber = this.goalMax(entityData, data[j]['name']);
        let serverNumber = 0;
        for (let i = 0; i < wizardData['server'].length; i ++) {
          if (Array.isArray(entityData) && entityData.filter(el => el['server'] === wizardData['server'][i]['id'] || el['server']['id'] === wizardData['server'][i]['id']).length === 0) {
            let currentLineItemMeta = this.lineItemFirstLoadData[wizardData['server'][i].name].filter(el => el['id'] === data[j]['id']);
            currentLineItemMeta = currentLineItemMeta.length > 0 ? currentLineItemMeta[0] : {};
            let extraData = {
              'lineItem': data[j]['id'],
              'name': data[j]['name'] + ((goalNumber + serverNumber) === 1 ? '' : ('_' + (goalNumber + serverNumber))),
              'server': (processed ? wizardData['server'][i].id : wizardData['server'][i])
            }
            serverNumber++;
            let extraFields = {};
            let revenueTypeCheck = false;
            if (this.tabConfig['meta'].hasOwnProperty('lineItemDetailsExtraParams') && this.tabConfig['meta']['lineItemDetailsExtraParams'].hasOwnProperty(wizardData['server'][i].name)) {
              extraFields = this.tabConfig['meta']['lineItemDetailsExtraParams'][wizardData['server'][i].name];
            }
            if (this.tabConfig['meta'].hasOwnProperty('revenueDefaultsGoals') && this.tabConfig['meta']['revenueDefaultsGoals'].hasOwnProperty(wizardData['server'][i].name)) {
              revenueTypeCheck = this.tabConfig['meta']['revenueDefaultsGoals'][wizardData['server'][i].name];
            }
            if (checkTypeMeta && checkTypeMeta['key']) {
              if (wizardData && wizardData.hasOwnProperty(checkTypeMeta['key'])) {
                switch (checkTypeMeta['values'].hasOwnProperty(wizardData[checkTypeMeta['key']]['name'])) {
                  case (true):
                    if (wizardData && wizardData.hasOwnProperty("proposals") && "id" in wizardData["proposals"]) {
                      extraData['proposal'] = this.proposal();
                      const extraLineItemMappingForProposal = this.tabConfig['meta']['extraLineItemMappingForProposal'];
                      if (extraLineItemMappingForProposal && extraLineItemMappingForProposal['lineItemDetailsExtraParams']) {
                        let fields = extraLineItemMappingForProposal['lineItemDetailsExtraParams'][wizardData['server'][i].name];
                        if (fields) {
                          Object.assign(extraFields, fields);
                        }
                      }
                    }
                    break;
                  default:
                    if (wizardData && wizardData.hasOwnProperty("campaigns") && "id" in wizardData["campaigns"]) {
                      extraData['campaign'] = this.campaign();
                    }
                    break;
                }
              }
            }
            let value = {};
            let ad_server_defaults = {};
            let ad_server_defaults_processed = {};
            if (currentLineItemMeta && currentLineItemMeta.hasOwnProperty('ad_server_defaults') && currentLineItemMeta['ad_server_defaults']) {
              ad_server_defaults = Object.assign({}, currentLineItemMeta['ad_server_defaults']);
            }
            if (currentLineItemMeta && currentLineItemMeta.hasOwnProperty('ad_server_defaults_processed') && currentLineItemMeta['ad_server_defaults_processed']) {
              ad_server_defaults_processed = Object.assign({}, currentLineItemMeta['ad_server_defaults_processed']);
            }
            currentLineItemMeta = Utility.renameKeyWithNewName(extraFields, currentLineItemMeta);
            let goalMapData = {};
            if (revenueTypeCheck && currentLineItemMeta && currentLineItemMeta.hasOwnProperty('revenueType') && currentLineItemMeta['revenueType'] && currentLineItemMeta['revenueType'].hasOwnProperty('id')) {
              let bulkService = new BulkService(this.api, this.dataShare, this.mixpanelService, this.wizardService, this.fieldCS);
              goalMapData = bulkService.getCampaignType(currentLineItemMeta['revenueType']['id'], this.bulkOperationType, this.goalDefaultDFP, this.leadType);
            }
            let rawData = Object.assign({}, ad_server_defaults, currentLineItemMeta, goalMapData);
            let processedData = Object.assign({}, ad_server_defaults_processed, currentLineItemMeta, goalMapData);
            this.setAdMetricsData(rawData, processedData, wizardData['server'][i]);
            if (processed) {
              value = Object.assign({}, processedData);
            } else {
              value = Object.assign({}, rawData);
            }
            if (value.hasOwnProperty('id')) {
              delete value['id'];
            }
            if (value.hasOwnProperty('name')) {
              delete value['name'];
            }
            value = Object.assign(extraData, value);
            const goal = await this.validation.formValidataion(value, processed, BulkWizardUtility.getExtraFields(value, this.tabConfig, wizardData['server'][i]['name']));
            if (goal) {
              temp.push(goal);
            }
          }
        }
      }
      Object.assign(data[j], { 'goals': temp });
      output.push(data[j]);
    }
    return output;
  }

  goalMax(data: any, name: string) {
    let count = 1;
    if (data.length > 0) {
      count = Math.max(...data.filter(el => el && el['name']).map(el => (el['name'].includes(name + '_') ? (!isNaN(Number(el['name'].slice(-1))) ? Number(el['name'].slice(-1)) : 0) : 0)));
      count += (count == 0 ? 2 : 1);
    }
    return count;
  }

  getAdMetricsData() {
    if (this.tabConfig && this.tabConfig['meta'].hasOwnProperty('checkForAdMetricData')) {
      const getMetricDataUrl = this.tabConfig['meta']['checkForAdMetricData']['getMetricDataUrl'];
      this.api.getBaseURL(getMetricDataUrl).subscribe(res => {
        if (res?.results) {
          this.adMetricData = res.results;
        }
      });
    }
  }

  setAdMetricsData(rawData, processedData, adServer) {
    // get ad_metric_data data using url ,then replace it with mapped goal_metric's id. 
    if (this.tabConfig && this.tabConfig['meta'].hasOwnProperty('checkForAdMetricData')) {
      const lookUpKey = this.tabConfig['meta']['checkForAdMetricData']['lookUpKey'];
      const serverKey = this.tabConfig['meta']['checkForAdMetricData']['serverKey'] ? this.tabConfig['meta']['checkForAdMetricData']['serverKey'] : 'id';
      if (lookUpKey && rawData.hasOwnProperty(lookUpKey) && processedData.hasOwnProperty(lookUpKey) && adServer?.id && adServer?.name) {
        const value = processedData[lookUpKey];
        const newValue = this.adMetricData.filter(el => el.id === value && el[serverKey] === adServer.id);
        if (newValue && newValue[0] && newValue[0].hasOwnProperty("id")) {
            rawData[lookUpKey] = newValue[0];
        }
      }
    }
  }
}
