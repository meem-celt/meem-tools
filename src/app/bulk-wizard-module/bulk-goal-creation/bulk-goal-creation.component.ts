import { Component, Output, EventEmitter, Input, OnChanges, SimpleChanges, AfterViewInit, OnInit } from '@angular/core';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BulkWizardValidationService } from '../_service/validation.service';

@Component({
  selector: 'bulk-wizard-goal-creation',
  templateUrl: './bulk-goal-creation.component.html',
  styleUrls: ['./bulk-goal-creation.component.scss']
})
export class BulkGoalCreationComponent implements AfterViewInit, OnChanges, OnInit {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Output() public isValid = new EventEmitter<boolean>();
  @Output() public tabNotmoved = new EventEmitter<number>();
  @Output() public emitOverrideTitle = new EventEmitter<string>();
  @Output() public overrideSubmitURL = new EventEmitter<string>();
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

  adServer = undefined;
  selectedGoalIndex = undefined;
  existing = undefined;

  adServerFilters = "";

  allLineItemMeta: any;
  mappingConfigForLineItemMetaGoalTemplate = {};

  goalDefaultDFP = [];

  validation: BulkWizardValidationService;
  validationReady = false;
  isAutoCreate = false;
  isAutoCreateChanged = false;
  leadType: any;

  constructor(private api: ApiService,
    private snackbarService: SnackbarService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService) { 
      this.dataShare.setLoaderState({ loading: true });
      this.validation = new BulkWizardValidationService(this.fieldCS, this.api, this.dataShare);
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
  }

  ngAfterViewInit() {
    this.isValid.emit(true);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.submit && changes.submit.currentValue !== changes.submit.previousValue && !changes.submit.firstChange) {
      this.update();
    }
    if (changes.lead && changes.lead.currentValue) {
      this.lineItemMetaConfig();
      this.changeLeadDetection(changes.lead.currentValue);
    }
  }

  changeLeadDetection(leadId) {
    const data = JSON.parse(sessionStorage.getItem("wizard"));
    const processedData = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    this.isAutoCreateGoals(data, leadId)
    if (data && data.hasOwnProperty('lineItems') && data['lineItems'].length > 0 && data['lineItems'][0].hasOwnProperty('id')) {
      const lineItemID = data['lineItems'][0]['id'];
      this.api.getBaseURL('core/lineItem/'.concat(lineItemID.toString(), '/?fields=lead')).subscribe(result => {
        this.isAutoCreateChanged = sessionStorage.getItem('is_autoCreate') === 'true' ? true : false !== this.isAutoCreate;
        if (result && result.hasOwnProperty('lead') && (result['lead'] !== leadId || this.isAutoCreateChanged)) {
          delete data['lineItems'];
          delete processedData['lineItems'];
          sessionStorage.setItem("wizard", JSON.stringify(data));
          sessionStorage.setItem("wizardProcessed", JSON.stringify(processedData));
          this.loadExistingData(leadId);
          sessionStorage.setItem('is_autoCreate', this.isAutoCreate.toString());
        } else {
          this.loadData();
        }
      });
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
      this.api.getLineItemCore(this.api.toQueryParams(params)).subscribe(result => {
        if (result && result.results) {
          this.allLineItemMeta = result.results;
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
      'fields': 'revenueType,roadBlockingType,creativeRotationType,deliveryRateType,lineItemType,companionDeliveryOption,goalLimitType,leadType',
      'depth': 1,
      'noPagination': true
    }
    const defaultsDFPAPI = this.bulkOperationType === 'goal' ? 'campaignAdTargetDefaultsDFP' : 'proposal_lineitem_defaults_dfp'; 
    this.api.getBaseURL(`core/${defaultsDFPAPI}/?`.concat(this.api.toQueryParams(params))).subscribe(result => {
      this.goalDefaultDFP = result;
      this.goalDefaultDFP.forEach(el => {
        el['campaignType']  = el['lineItemType'];
        return el;
      });
    });
  }

  loadExistingData(leadID) {
    const data = JSON.parse(sessionStorage.getItem("wizard"));
    const processedData = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    
    this.overridePageTitle(data['leadType']['name']);
    this.overrideType(data['leadType']['name']);
    this.overrideURL(data['leadType']['name']);
    this.api.getBaseURL(eval(this.existingBulkOperationURL)).subscribe(result => {
      if (result && result.hasOwnProperty('raw') && result.hasOwnProperty('processed') 
            && Array.isArray(result['raw']) && result['raw'].length > 0  && Array.isArray(result['processed']) && result['processed'].length > 0) {
            this.firstLoad(result, data['leadType']['name'], data, processedData);
      } else {
        this.loadData();
      }
    }, error => {
      this.loadData();
    });
  }

  firstLoad(result, leadType, data, processedData) {
    if (this.allLineItemMeta && this.validationReady) {
      this.processData(result['raw']).then(output => {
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
      this.emitOverrideTitle.emit("Add ".concat(this.overrideTitle));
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
    this.dataShare.setLoaderState({ loading: false });
    const data = JSON.parse(sessionStorage.getItem("wizard"));
    const processedData = JSON.parse(sessionStorage.getItem("wizardProcessed"));

    if (data && data.hasOwnProperty('leadType') && data['leadType'].hasOwnProperty('name')) {
      this.setAdServerFilters(data['leadType']['name']);
      this.overridePageTitle(data['leadType']['name']);
      this.overrideType(data['leadType']['name']);
      // this.getBulkOperationData(data['lead'], data['leadType']['name']);
    }

    if (data && data.hasOwnProperty('lineItems') && data['lineItems'].length > 0) {
      this.data = data['lineItems'];
      this.processedData = processedData['lineItems'];
    } else {
      if (data && data.hasOwnProperty('lead') && data['lead'].hasOwnProperty('id')) {
        const params = { 'fields': 'id,name,startDate,endDate,rate,quantity,value,discount', 'lead': data['lead']['id'] };
        this.api.getLineItemCore(this.api.toQueryParams(params)).subscribe(result => {
          if (result.results) {
            this.data = JSON.parse(JSON.stringify(result.results));
            this.processedData = JSON.parse(JSON.stringify(result.results));
            this.data.forEach(element => {
              Object.assign(element, { 'goals': [] });
            });
            this.processedData.forEach(element => {
              Object.assign(element, { 'goals': [] });
            });
            Object.assign(data, { 'lineItems': this.data });
            Object.assign(processedData, { 'lineItems': this.processedData });
          }
        });
      }
    }
  }

  update() {
    if (this.adServer == undefined && this.selectedGoalIndex == undefined && this.existing == undefined) {
      this.updateStorage(true);
    } else {
      this.adServer = null;
      this.selectedGoalIndex = null;
      this.existing = null;
    }
  }

  updateGoalSelected(event) {
    this.adServer = event['adserver'];
    this.selectedGoalIndex = event['index'];
    this.existing = event['existing'];
  }

  updateStorage(event) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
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
    if ((status.length === 1 && status[0].toString().toLowerCase() === 'completed') || allGoals.length === 0 || this.changeTabFlag === -1) {
      this.tabNotmoved.emit(1 + this.changeTabFlag);
      this.valueUpdated.emit(true);
      // this.isValid.emit(Boolean(status[0]));
    } else {
      this.tabNotmoved.emit(1);
      this.snackbarService.clear();
      this.snackbarService.add({
        html: "<span class='icon2-failed' style='font-size: 14px;'><span class='path1'></span><span class='path2'></span><span class='path3'></span></span><span class='ml-2 d-color op5'>Form is incomplete</span>",
        msg: 'forms is incomplete',
        action: [
          {
            text: "Close",
            onClick: () => {
              this.snackbarService.clear();
            }
          }],
        timeout: 4000
      });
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



  get campaign() {
    let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
    if (wizardData && wizardData.hasOwnProperty("campaigns") && "id" in wizardData["campaigns"]){
      return wizardData["campaigns"]["id"];
    }
    return null;
  }

  get proposal() {
    let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
    if (wizardData && wizardData.hasOwnProperty("proposals") && "id" in wizardData["proposals"]){
      return wizardData["proposals"]["id"];
    }
    return null;
  }

  getCampaignType(revenueType) {
    const data = this.goalDefaultDFP.filter(el => el['revenueType']['id'] === revenueType);
    if (data.length > 0) {
      return data[0];
    }
  }

  async processData(data, processed=false) {
    let output = [];
    let checkTypeMeta;
    let checkTypeMetaKey;
    let checkTypeMetaValues;
    data.forEach(async element => {
      let lineItemData;
      let temp = [];
      let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
      let entityData;
      if(this.tabConfig && this.tabConfig.hasOwnProperty('meta') && this.tabConfig.meta.hasOwnProperty('checkForLeadType')) {
        checkTypeMeta = this.tabConfig['meta']['checkForLeadType'];
        checkTypeMetaKey = this.tabConfig['meta']['checkForLeadType']['key'];
        checkTypeMetaValues = this.tabConfig['meta']['checkForLeadType']['values'];
        if(checkTypeMetaKey) {
          if(wizardData &&  wizardData[checkTypeMetaKey] && wizardData[checkTypeMetaKey]['name']) {
            entityData = checkTypeMetaValues[wizardData[checkTypeMetaKey]['name']] ? element[checkTypeMetaValues[wizardData[checkTypeMetaKey]['name']]] : element[checkTypeMetaValues['default']];
          }
        }
      }
      if (this.allLineItemMeta) {
        lineItemData = Utility.renameKeyWithNewName(this.mappingConfigForLineItemMetaGoalTemplate, this.allLineItemMeta.filter(el => el['id'] === element['id'])[0]);    
        if(checkTypeMeta && checkTypeMeta['key'] && wizardData &&  wizardData[checkTypeMeta['key']] && wizardData[checkTypeMeta['key']]['name']) {
          if (checkTypeMetaValues[wizardData[checkTypeMetaKey]['name']]) {
            const extraLineItemMappingForProposal =  this.tabConfig.meta['extraLineItemMappingForProposal'];
            if(extraLineItemMappingForProposal && extraLineItemMappingForProposal['lineItemMetaMapping']) {
              let extraMappingData =  Utility.renameKeyWithNewName(extraLineItemMappingForProposal['lineItemMetaMapping'], this.allLineItemMeta.filter(el => el['id'] === element['id'])[0]);
              Object.assign(lineItemData, extraMappingData);
            }
          }   
        }
        delete lineItemData['id'];
      }
      await entityData.forEach(el => {
        Object.assign(el, {'lineItem': element['id']} );
        if (entityData.length === 1 && !el['is_pushed_to_adserver']) {
          if (el && el.hasOwnProperty('server') && Number.isInteger(el['server']['id']) && 
              lineItemData && lineItemData.hasOwnProperty('server') && 
              ((lineItemData['server'] && lineItemData['server']['id'] && 
                Number.isInteger(el['server']['id']) === Number.isInteger(lineItemData['server']['id'])) 
              ) || !lineItemData['server'])
          el = Object.assign(lineItemData, el);
        }
        temp.push(this.validation.formValidataion(el, processed));
      });
      if (this.isAutoCreate) {
        let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
        let goalNumber = this.goalMax(entityData, element['name']);
        let serverNumber = 0;
        wizardData['server'].forEach((adserver: any) => {
          if (Array.isArray(entityData) && entityData.filter(el => el['server'] === adserver['id'] || el['server']['id'] === adserver['id']).length === 0) {
            const extraData = {
              'lineItem': element['id'],
              'name': element['name'] + ((goalNumber + serverNumber) === 1 ? '' : ('_' + (goalNumber + serverNumber)))
            }
            serverNumber++;
            if (checkTypeMeta && checkTypeMeta['key']) {
              if (wizardData && wizardData.hasOwnProperty(checkTypeMeta['key'])) {
                switch (checkTypeMeta['values'].hasOwnProperty(wizardData[checkTypeMeta['key']]['name'])) {
                  case (true):
                    if (wizardData && wizardData.hasOwnProperty("proposals") && "id" in wizardData["proposals"]) {
                      extraData['proposal'] = this.proposal;
                    }
                    break;
                  default:
                    if (wizardData && wizardData.hasOwnProperty("campaigns") && "id" in wizardData["campaigns"]) {
                      extraData['campaign'] = this.campaign;
                    }
                    break;
                }
              }
            }
            let value = {};
            let server = { server: adserver };
            if (lineItemData && lineItemData.server && lineItemData.server.id === adserver.id) {
              value = Object.assign(value, lineItemData, extraData, server);
            } else {
              let lineItem = {};
              if (this.allLineItemMeta) {
                let autoData = {...[...this.allLineItemMeta.filter(el => el['id'] === element['id'])][0]};
                if (autoData) {
                  delete autoData['id'];
                  if (autoData['lineItem_bulk_upload_config']) {
                    delete autoData['lineItem_bulk_upload_config'];
                  }
                  lineItem = Utility.renameKeyWithNewName(this.mappingConfigForLineItemMetaGoalTemplate, autoData);
                }
              }
              value = Object.assign(value, lineItem, extraData, server);
            }
            if (value.hasOwnProperty('revenueType') && value['revenueType'] 
                  && value['revenueType'].hasOwnProperty('id') && !value['campaignType']) {
              const data = this.getCampaignType(value['revenueType']['id']);
              if (data) {
                Object.assign(value, data);
              }
            }
            const goal = this.validation.formValidataion(value, processed);
            if (goal) {
              temp.push(goal);
            }
          }
        });
      }
      Object.assign(element, { 'goals': temp });
      output.push(element);
    });
    return output;
  }

  goalMax(data: any, name: string) {
    let count = 1;
    if (data.length > 0) {
      count = Math.max(...data.filter(el => el && el['name']).map(el => (el['name'].includes(name + '_') ? Number(el['name'].slice(-1)) : 0)));
      count += (count == 0 ? 2 : 1);
    }
    return count;
  }
}