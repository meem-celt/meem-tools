import { Component, Input, EventEmitter, Output, OnChanges, SimpleChanges } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input.field';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { BulkWizardValidationService } from '../../../_service/validation.service';

@Component({
  selector: 'wizard-goal-listing',
  templateUrl: './goal-listing.component.html',
  styleUrls: ['./goal-listing.component.scss']
})
export class GoalListingComponent implements OnChanges {
  @Output() public valueUpdate = new EventEmitter<boolean>();
  @Output() public selectedGoalDelete = new EventEmitter<boolean>();
  @Output() public goalChangeOutput = new EventEmitter<{ "adserver": string, "index": number, "existing": boolean }>();
  @Input() data: any;
  @Input() processedData: any;
  @Input() adServerFilters: string;
  @Input() operationTitle: string;
  @Input() bulkOperationType: string;
  @Input() tabConfig: any;
  @Input() goalDefaultDFP: any;
  @Input() validation: BulkWizardValidationService;
  @Input() leadType: any;
  @Input() resetGoal: number;
  @Input() requiredForm: any;
  existing = true;
  submit = true;
  showListing = {};
  form: UntypedFormGroup = this.fieldCS.toFormGroup([]);
  fields: BaseInputField<any>[];
  adServerList: any[] = [];
  goalTemplateFormGroup: any = {};
  goalTemplateData: any = {};
  goalSelected = {};
  activeTabIndex = 0;
  bulkNode = 'goals';

  constructor(private fieldCS: FieldControlService,
    private api: ApiService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue && JSON.stringify(changes.data.previousValue) !== JSON.stringify(changes.data.currentValue)) {
      this.data = changes.data.currentValue;
      this.goalSelected = {};
      this.existing = this.data[this.bulkNode].filter(el => el.hasOwnProperty('id')).length > 0;
      this.setFirstExistingGoalPreselected();
    }
    if (changes.adServerFilters && changes.adServerFilters.currentValue) {
      this.getAdServerList(changes.adServerFilters.currentValue);
    }
    if (changes.resetGoal && changes.resetGoal.currentValue) {
      this.goalSelected = {};
    }
  }

  setFirstExistingGoalPreselected() {
    if (this.goalSelected && this.getGoals().length > 0 && Object.keys(this.goalSelected).every(function (k) { return this.goalSelected[k] === undefined })) {
      this.setGoalSelected(this.getGoals()[0].server.id, 0)
    }
  }

  getAdServerList(adServerName) {
    this.api.getBaseURL('core/adServer/?fields=id,name&ordering=id&name__in='.concat(adServerName)).subscribe(result => {
      if (result.results) {
        this.adServerList = adServerName.split(',');
        this.adServerList = this.adServerList.filter((server: string) => result.results.find((el: any) => el.name == server));
        this.adServerList = this.adServerList.map((server: string) => result.results.find((el: any) => el.name == server));
        this.adServerList.forEach(el => {
          Object.assign(this.showListing, { [el['name']]: true });
        });
      }
    });
  }

  setFormGroupTemplate(form: UntypedFormGroup, adserver) {
    Object.assign(this.goalTemplateFormGroup, { [adserver]: form });
    setTimeout(() => {
      if (this.goalTemplateFormGroup[adserver].controls.hasOwnProperty('goalTemplate')) {
        this.goalTemplateFormGroup[adserver].controls['goalTemplate'].valueChanges.subscribe(result => {
          if (result) {
            this.savePresetDataToCurrentGoal(result, adserver);
          } else {
            Object.assign(this.goalTemplateData, { [adserver]: {} });
          }
        });
      }
    }, 500);
  }

  savePresetDataToCurrentGoal(data, server) {
    let params = { 'depth': 1 };
    const adServer = this.adServerList.find(el => el['id'] === server);
    if (this.tabConfig['meta'].hasOwnProperty('goalTemplateFields') && adServer) {
      params['fields'] = this.tabConfig['meta']['goalTemplateFields'][adServer['name']];
    } else {
      console.error("goal Template fields are not configured.")
    }
    this.api.getBaseURL('core/goalTemplate/'.concat(data['id'], '/?', this.api.toQueryParams(params))).subscribe(result => {
      if (result.hasOwnProperty('id')) {
        delete result['id'];
      }
      if (result.hasOwnProperty('name')) {
        delete result['name'];
      }
      Object.assign(result, { 'goalTemplate': data });
      Object.assign(this.goalTemplateData, { [server]: result });
    });
  }

  getFilteredGoalExistingORNot() {
    if (this.existing) {
      return this.data[this.bulkNode].filter(el => el.hasOwnProperty('id'));
    }
    return this.data[this.bulkNode].filter(el => !el.hasOwnProperty('id'));
  }

  getFilteredProcessedGoalExistingORNot() {
    if (this.existing) {
      return this.processedData[this.bulkNode].filter(el => el.hasOwnProperty('id'));
    }
    return this.processedData[this.bulkNode].filter(el => !el.hasOwnProperty('id'));
  }

  getGoals(server = null) {
    if (this.data && this.data.hasOwnProperty(this.bulkNode)) {
      if (server === null) {
        return this.data[this.bulkNode];
      } else {
        if (server && server.hasOwnProperty('id')) {
          return this.getFilteredGoalExistingORNot().filter(el => el.server.id === server.id);
        } else {
          return this.getFilteredGoalExistingORNot().filter(el => el.server.id === server);
        }
      }
    } else {
      return [];
    }
  }

  getProcessGoal(server = null) {
    if (this.processedData && this.processedData.hasOwnProperty(this.bulkNode)) {
      if (server === null) {
        return this.processedData[this.bulkNode];
      } else {
        if (server && server.hasOwnProperty('id')) {
          return this.getFilteredProcessedGoalExistingORNot().filter(el => el.server === server.id);
        } else {
          return this.getFilteredProcessedGoalExistingORNot().filter(el => el.server === server);
        }
      }
    } else {
      return [];
    }
  }

  getCount(adserver) {
    return this.getGoals(adserver).length;
  }

  goalName(processed: boolean) {
    let count = 1;
    if (processed) {
      if (this.getProcessGoal().length > 0) {
        count = Math.max(...this.getProcessGoal().filter(el => el && el['name']).map(el => (el['name'].includes(this.data['name'] + '_') ? Number(el['name'].slice(-1)) : 0))) + 1;
      }
    } else {
      if (this.getGoals().length > 0) {
        count = Math.max(...this.getGoals().filter(el => el && el['name']).map(el => (el['name'].includes(this.data['name'] + '_') ? Number(el['name'].slice(-1)) : 0))) + 1;
      }
    }
    return this.data['name'] + "_" + count;
  }

  getProcessedData(data) {
    Object.keys(data).forEach(key => {
      if (data[key] && data[key].hasOwnProperty("id") && data[key].hasOwnProperty("name")) {
        data[key] = data[key]['id'];
      } else if (data[key] && Array.isArray(data[key]) && data[key].length > 0 && data[key][0].hasOwnProperty("id")) {
        data[key] = data[key].map(el => el.id);
      }
    })
    return data;
  }

  getCampaignType(revenueType) {
    let data;
    if (this.bulkOperationType === 'proposal') {
      data = this.goalDefaultDFP.filter(el => el['revenueType']['id'] === revenueType && el['leadType']['id'] === this.leadType['id']);
    } else {
      data = this.goalDefaultDFP.filter(el => el['revenueType']['id'] === revenueType);
    }
    if (data.length > 0) {
      let output = {};
      for (let [key, value] of Object.entries(data[0])) {
        if (key && value) {
          output[key] = value['id']
        }
      }
      return output;
    }
  }

  addItem(adserver) {
    let params = {
      'server_id': adserver.id,
      'fields': 'ad_server_defaults,ad_server_defaults_processed',
      'depth': 1,
      'get_raw_processed': true
    }
    let extraFields;
    let goalTemplateData = {};
    if (this.tabConfig['meta'].hasOwnProperty('lineItemDetailsExtraParams') && this.tabConfig['meta']['lineItemDetailsExtraParams'].hasOwnProperty(adserver.name)) {
      extraFields = this.tabConfig['meta']['lineItemDetailsExtraParams'][adserver.name]
      params['fields'] = params.fields + "," + Object.keys(extraFields);
    }
    let extraParams = { 'lineItem': this.data['id'], 'server': adserver };
    let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
    if (this.tabConfig && this.tabConfig.hasOwnProperty('meta') && this.tabConfig['meta'].hasOwnProperty('checkForLeadType')) {
      let checkTypeMeta = this.tabConfig['meta']['checkForLeadType'];
      if (checkTypeMeta && checkTypeMeta['key']) {
        if (wizardData && wizardData.hasOwnProperty(checkTypeMeta['key'])) {
          switch (checkTypeMeta['values'].hasOwnProperty(wizardData[checkTypeMeta['key']]['name'])) {
            case (true):
              if (wizardData && wizardData.hasOwnProperty("proposals") && "id" in wizardData["proposals"]) {
                Object.assign(extraParams, { "proposal": wizardData["proposals"]["id"] });
                const extraLineItemMappingForProposal = this.tabConfig['meta']['extraLineItemMappingForProposal'];
                if (extraLineItemMappingForProposal && extraLineItemMappingForProposal['lineItemDetailsExtraParams']) {
                  let fields = extraLineItemMappingForProposal['lineItemDetailsExtraParams'][adserver.name];
                  if (fields) {
                    Object.assign(extraFields, fields);
                  }
                }
                if (extraLineItemMappingForProposal && "goalTemplateMapping" in extraLineItemMappingForProposal && this.goalTemplateData.hasOwnProperty(adserver.id)) {
                  goalTemplateData = this.goalTemplateData[adserver.id];
                  goalTemplateData = Utility.renameKeyWithNewName(extraLineItemMappingForProposal['goalTemplateMapping'], this.goalTemplateData[adserver.id]);
                }
              }
              break;
            default:
              if (wizardData && wizardData.hasOwnProperty("campaigns") && "id" in wizardData["campaigns"]) {
                Object.assign(extraParams, { "campaign": wizardData["campaigns"]["id"] });
              }
              if (this.tabConfig['meta'] && "extraLineItemMappingForGoal" in this.tabConfig['meta']) {
                const extraLineItemMappingForGoal = this.tabConfig['meta']['extraLineItemMappingForGoal'];
                if (extraLineItemMappingForGoal && "goalTemplateMapping" in extraLineItemMappingForGoal && this.goalTemplateData.hasOwnProperty(adserver.id)) {
                  goalTemplateData = this.goalTemplateData[adserver.id];
                  goalTemplateData = Utility.renameKeyWithNewName(extraLineItemMappingForGoal['goalTemplateMapping'], this.goalTemplateData[adserver.id]);
                }
              }
              break;
          }
        }
      }
    }
    // 2nd tab add new goal
    let goalTemplateMergeParams = {};
    if (goalTemplateData && Object.keys(goalTemplateData).length > 0) {
      goalTemplateMergeParams['server_id'] = adserver.id,
        goalTemplateMergeParams['merge_targeting'] = true;
      goalTemplateMergeParams['goal_template_id'] = goalTemplateData['goalTemplate']['id'];
      goalTemplateMergeParams['get_raw_processed'] = true;
    }
    this.api.getLineItem(this.data.id, "?" + this.api.toQueryParams(Object.assign({}, params, goalTemplateMergeParams)))
      .subscribe((result) => {
        if (result) {
          let goalMapData;
          let ad_server_defaults = {};
          let ad_server_defaults_processed = {};
          if (result.hasOwnProperty('ad_server_defaults') && result['ad_server_defaults']) {
            ad_server_defaults = Object.assign({}, result['ad_server_defaults']);
          }
          if (result.hasOwnProperty('ad_server_defaults_processed') && result['ad_server_defaults_processed']) {
            ad_server_defaults_processed = Object.assign({}, result['ad_server_defaults_processed']);
          }
          result = Utility.renameKeyWithNewName(extraFields, result);
          if (result && result['revenueType']) {
            goalMapData = this.getCampaignType(result['revenueType']['id']);
          }
          let overAllExtraFieldsValues = {};
          const currentServer = adserver?.['name'] ? adserver['name'] : '';
          const overAllExtraFieldsMeta = this.tabConfig?.['meta']?.['overAllExtraFields'] ? this.tabConfig['meta']['overAllExtraFields'] : {};
          const overAllExtraFields = (overAllExtraFieldsMeta.hasOwnProperty(currentServer)) ? overAllExtraFieldsMeta[currentServer] : Array.isArray(overAllExtraFieldsMeta) ? overAllExtraFieldsMeta : [];
          overAllExtraFields.forEach(key => {
            if (result && result.hasOwnProperty(key) && result[key]) {
              overAllExtraFieldsValues[key] = result[key];
            }
          });
          let rawData = Object.assign({}, ad_server_defaults, result, extraParams, goalMapData, goalTemplateData);
          let processedData = Object.assign({}, ad_server_defaults_processed, this.getProcessedData(result), extraParams, goalMapData, goalTemplateData);
          processedData = this.fieldCS.getValidValue(this.validation.formValidataion(processedData, true));
          let index = this.tabConfig?.meta?.requiredForms.findIndex(ele => ele.server == rawData?.server?.name);
          let targetingValid = index > -1 && this.tabConfig?.meta?.requiredForms[index]?.forms.length > 0 ? this.validation.validateTargeting(this.requiredForm, rawData) : true;
          rawData = this.validation.formValidataion(rawData, false, overAllExtraFieldsValues, targetingValid);
          this.addRawPushGoalData(adserver, rawData);
          this.addProcessGoal(adserver, processedData);
          this.goalSelected = {};
          this.setGoalSelected(adserver.id, this.getGoals(adserver).length - 1);
        }
      });
  }

  addRawPushGoalData(server, default_data) {
    let data = {
      'name': this.goalName(false),
      'server': server
    };
    if (default_data.hasOwnProperty('id')) {
      delete default_data['id'];
      delete default_data['name'];
    }

    Object.assign(data, default_data);
    this.getGoals().push(data);
  }

  addProcessGoal(adserver, default_data) {
    let data = {
      'name': this.goalName(true),
      'server': adserver.id
    };
    if (default_data.hasOwnProperty('id')) {
      delete default_data['id'];
      delete default_data['name'];
    }
    Object.assign(data, default_data);
    this.processedData[this.bulkNode].push(data);
  }

  getSelectedGoal(adserver) {
    if (this.goalSelected) {
      if (this.goalSelected.hasOwnProperty(adserver)) {
        if (this.goalSelected[adserver] && this.goalSelected[adserver].hasOwnProperty('existing')
          && this.goalSelected[adserver]['existing'] === this.existing) {
          return this.goalSelected[adserver]['index'];
        } else {
          return null;
        }
      } else {
        Object.assign(this.goalSelected, { [adserver]: undefined });
      }
    }
  }

  setGoalSelected(adserver, index) {
    if (index === this.getSelectedGoal(adserver)) {
      return;
    }
    sessionStorage.removeItem('fixedValue');
    this.goalSelected = {};
    sessionStorage.setItem("adServer", JSON.stringify({ server: adserver }));
    Object.assign(this.goalSelected, { [adserver]: { 'index': index, 'existing': this.existing } });
    this.goalChangeOutput.emit({ adserver: adserver, index: index, existing: this.existing });
  }

  getDeleteData(processed, server) {
    if (processed) {
      if (this.existing) {
        return this.processedData[this.bulkNode].filter(el => el.server !== server).concat(
          this.processedData[this.bulkNode].filter(el => el.server === server && !el.hasOwnProperty("id")))
      } else {
        return this.processedData[this.bulkNode].filter(el => el.server !== server).concat(
          this.processedData[this.bulkNode].filter(el => el.server === server && el.hasOwnProperty("id")))
      }
    } else {
      if (this.existing) {
        return this.data[this.bulkNode].filter(el => el.server.id !== server).concat(
          this.data[this.bulkNode].filter(el => el.server.id === server && !el.hasOwnProperty("id")))
      } else {
        return this.data[this.bulkNode].filter(el => el.server.id !== server).concat(
          this.data[this.bulkNode].filter(el => el.server.id === server && el.hasOwnProperty("id")))
      }
    }
  }

  deleteTrigger(server, index) {
    if (this.goalSelected && this.goalSelected[server] && this.goalSelected[server]['index'] === index && this.goalSelected[server]['existing'] === this.existing) {
      this.goalSelected[server] = undefined;
      this.selectedGoalDelete.emit(true);
      this.goalChangeOutput.emit({ adserver: null, index: null, existing: null });
    } else {
      if (index && this.goalSelected[server] && index < this.goalSelected[server]['index']) {
        this.goalSelected[server]['index'] = this.goalSelected[server]['index'] - 1;
      }
    }
    if (this.data && this.data.hasOwnProperty(this.bulkNode) && this.data.goals.length > 0) {
      let data = this.getGoals(server);
      data.splice(index, 1);
      this.data[this.bulkNode] = this.getDeleteData(false, server).concat(data);
    }
    if (this.processedData && this.processedData.hasOwnProperty(this.bulkNode) && this.processedData.goals.length > 0) {
      let processedData = this.getProcessGoal(server);
      processedData.splice(index, 1);
      this.processedData[this.bulkNode] = this.getDeleteData(true, server).concat(processedData);
    }
    this.valueUpdate.emit(true);
  }

  getObjectKeysOfGoalTemplateControls(adserver) {
    if (this.goalTemplateFormGroup && this.goalTemplateFormGroup.hasOwnProperty(adserver)) {
      return Object.keys(this.goalTemplateFormGroup[adserver].controls).length > 0;
    }
    return false;
  }

  updateGoalName(server, index, newName) {
    this.getGoals(server)[index]['name'] = newName;
    this.getProcessGoal(server)[index]['name'] = newName;
  }
}
