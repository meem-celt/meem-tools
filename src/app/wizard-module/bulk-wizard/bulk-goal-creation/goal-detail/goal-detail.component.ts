import { AfterViewInit, Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { combineLatest, Observable, Subscription } from 'rxjs';
import { debounceTime, pairwise, startWith } from 'rxjs/operators';
import { BulkWizardValidationService } from 'src/app/wizard-module/_service/validation.service';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { WizardService } from 'src/app/wizard-module/_service/wizard.service';

@Component({
  selector: 'wizard-goal-detail',
  templateUrl: './goal-detail.component.html'
})
export class GoalDetailComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Output() valueUpdated = new EventEmitter<boolean>();
  @Output() formValid = new EventEmitter<boolean>(false);
  @Input() lineItemChanged: number;
  @Input() adserverSelection: string;
  @Input() goalIndex: number;
  @Input() existing: boolean;
  @Input() selectedGoalDelete: boolean;
  @Input() data;
  @Input() processedData;
  @Input() tabConfig;
  @Input() overrideTitle: string;
  @Input() bulkOperationType: string;
  @Input() existingEntityBulkOperationType: string;
  @Input() defaultDFP: [];
  @Input() validation: BulkWizardValidationService;
  @Input() finalSubmit: number;
  newItemValue = {};
  bulkNode = 'goals';
  goalSelection: { adserver: any, goalIndex: number, existing: boolean } = { adserver: null, goalIndex: null, existing: null };
  goalData: any = {};
  tab = 1;
  swapTab = 1;
  tabChanged = false;
  form: UntypedFormGroup;
  submit = 0;
  submitWithoutErrorField = 0;
  hide = false;
  selectGoal = true;
  showTargeting = true;
  adServerList = [];
  noTargteingIds = [];
  goalTemplateSubscription: Subscription;
  changeListnerSubscription: Subscription;
  wizardData = {};
  isFirstTimeChangeForExistingObject = true;
  currentIndex: number;
  isValid = [true,true];
  formValidationStatus = [];
  noTargetingServers: any;
  reset: number = 0;
  
  constructor(private api: ApiService,
    private dataShare: DataShareService,
    private utilService: UtilsService,
    private wizardService: WizardService) {
    this.getAdServerList();
    this.dataShare.getFormPaneStatus().subscribe((status: any) => {
      this.isValid = status;
    });
  }

  ngAfterViewInit() {
    this.goalData = this.getDataAdserver();
    this.wizardData = JSON.parse(sessionStorage.getItem("wizard"));
  }

  listen(event: UntypedFormGroup) {
    this.form = event;
    setTimeout(() => {
      if (this.goalTemplateSubscription) {
        this.goalTemplateSubscription.unsubscribe();
      }
      if (event.controls.hasOwnProperty('goalTemplate')) {
        this.goalTemplateSubscription = event.controls['goalTemplate'].valueChanges.subscribe(
            (selectedValue) => {
              if (event?.touched && selectedValue) {
                let values = Object.assign({}, event.value);
                this.dataShare.showDialogBox({
                  icon: "icon2-warning",
                  title: "Alert",
                  irreversible: true,
                  isBackdropDisabled: true,
                  message: "Are you sure you want to merge the targeting?",
                  actions: [
                    {
                      text: "No",
                      class: "btn btn-light btn-lg sbh-14 d-color me-2",
                      onClick: () => {
                        this.savePresetDataToCurrentGoal(selectedValue, values);
                      }
                    }, {
                      text: "Yes",
                      class: "btn btn-primary sbh-14 btn-lg",
                      onClick: () => {
                        this.savePresetDataToCurrentGoal(selectedValue, values, true);
                      }
                    }
                  ]
                });
              }
              }
          );
      }
    }, 1000);
    if (!this.changeListnerSubscription && this.tabConfig.meta.hasOwnProperty('valueChangeListner')
      && this.tabConfig.meta['valueChangeListner']
      && this.tabConfig.meta['valueChangeListner'].hasOwnProperty(this.bulkOperationType)
      && Array.isArray(this.tabConfig.meta['valueChangeListner'][this.bulkOperationType])) {
      const valueChangeKeys = this.tabConfig.meta['valueChangeListner'][this.bulkOperationType];
      let valueChangeMapping: any;
      if (this.tabConfig.meta.hasOwnProperty('valueChangeMapping')) {
        valueChangeMapping = this.tabConfig.meta.valueChangeMapping;
      }
      let lookUpkeysChangeListner: Observable<any>[] = [];
      valueChangeKeys.forEach((field: string) => {
        if (field && event.controls?.[field]) {
          if (event.controls[field].value) {
            lookUpkeysChangeListner.push(event.controls[field].valueChanges.pipe(pairwise()));
          } else {
            lookUpkeysChangeListner.push(event.controls[field].valueChanges.pipe(startWith("")));
          }
        }
      });
      this.changeListnerSubscription = combineLatest(lookUpkeysChangeListner)
        .pipe(debounceTime(500))
        .subscribe(([,next]) => {
          if (!next) {
            return;
          }
          if (this.isFirstTimeChangeForExistingObject) {
            this.isFirstTimeChangeForExistingObject = false;
            return;
          }
          let params = valueChangeKeys.reduce((o, key) => Object.assign(o, { [key]: event.controls[key].value && event.controls[key].value.hasOwnProperty("id") ? event.controls[key].value.id : event.controls[key].value }), {});
          if (this.bulkOperationType === "proposal") {
            Object.assign(params, {'leadType': this.wizardData['leadType']['id'] });
          }
          let removeKeys = ['environmentType', 'adExchangeEnvironment'];
          if (this.tabConfig.meta.hasOwnProperty('deleteKeysFromvalueChange')) {
            removeKeys.concat(this.tabConfig.meta.deleteKeysFromvalueChange);
          }
          removeKeys.forEach(key => {
            if (key in params) {
              delete params[key];
            }
          });
          const val = Utility.listFilterUsingParams(this.defaultDFP, params);
          if (Array.isArray(val) && val.length > 0) {
            setTimeout(() => {
              let newData = {};
              Object.keys(val[0]).forEach(key => {
                if (event.controls.hasOwnProperty(key) && val[0][key]) {
                  Object.assign(newData, {[key] : val[0][key]} );
                } else {
                  Object.assign(newData, {[key] : null } );
                }
              });
              Object.assign(this.getDataAdserver(), newData);
              this.goalData = this.getDataAdserver();
            }, 700);
          }
        });
    }
  }

  async getAdServerList() {
    this.noTargetingServers = await this.utilService.getNoTargetingServers();
    this.api.getBaseURL('core/adServer/?fields=id,name&ordering=id').subscribe(result => {
      if (result.results && result.results.length > 0 && result.results[0].hasOwnProperty('id')) {
        this.adServerList = result.results;
        this.adServerList.find(adServer => {
          if (this.noTargetingServers.includes(adServer.name) && adServer.id) {
            this.noTargteingIds.push(adServer.id);
          }
        });
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue) {
      this.data = changes.data.currentValue;
    }
    if (changes.processedData && changes.processedData.currentValue) {
      this.processedData = changes.processedData.currentValue;
    }
    if (changes.selectedGoalDelete && changes.selectedGoalDelete.currentValue) {
      this.selectedGoalDelete = changes.selectedGoalDelete.currentValue;
    }
    if (changes?.finalSubmit?.currentValue && changes?.finalSubmit?.currentValue !== changes?.finalSubmit?.previousValue) {
      this.submit++;
    }
    if (this.adserverSelection && this.goalIndex >= 0) {
      if ((this.goalSelection.adserver === null || this.goalSelection.adserver === undefined)
        && (this.goalSelection.existing === null || this.goalSelection.existing === undefined)
        && (this.goalSelection.goalIndex === null || this.goalSelection.goalIndex === undefined)) {
        this.goalSelection.adserver = this.adserverSelection;
        this.goalSelection.goalIndex = this.goalIndex;
        this.goalSelection.existing = this.existing;
        this.hide = true;
        this.changeListnerSubscription = null;
        this.goalTemplateSubscription = null;
        this.isFirstTimeChangeForExistingObject = true;
        setTimeout(() => {
          this.tab = 1;
          this.hide = false;
          this.selectGoal = false;
        }, 500);
      } else {
        if (!this.tabChanged && (this.goalIndex !== this.goalSelection.goalIndex
          || this.adserverSelection !== this.goalSelection.adserver
          || this.existing !== this.goalSelection.existing)) {
          this.submitWithoutErrorField += 1;
          this.changeListnerSubscription = null;
          this.goalTemplateSubscription = null;
          this.isFirstTimeChangeForExistingObject = true;
        }
      }
    } else {
      setTimeout(() => {
        this.goalSelection.adserver = this.adserverSelection;
        this.goalSelection.goalIndex = this.goalIndex;
        this.goalSelection.existing = this.existing;
        this.hide = true;
      }, 300);

      this.submitWithoutErrorField += 1;
      this.changeListnerSubscription = null;
      this.isFirstTimeChangeForExistingObject = true;
      setTimeout(() => {
        this.tab = 1;
        this.hide = false;
      }, 500);
    }
    if (changes.lineItemChanged && changes.lineItemChanged.currentValue &&
      changes.lineItemChanged.currentValue !== changes.lineItemChanged.previousValue) {
        this.selectGoal = false;
        this.goalTemplateSubscription = null;
        this.submitWithoutErrorField += 1;
        setTimeout(() => {
          this.tab = 1;
          this.valueUpdated.emit(true);
        }, 300);
    }
  }

  statusUpdate(event) {
    if (!this.selectedGoalDelete) {
      let formStatus = this.getDataAdserver().formValidationStatus;
      formStatus[this.tab === 1 ? 0 : 1] = event
      this.isValid = formStatus;
      Object.assign(this.getDataAdserver(), { 'formValidationStatus': formStatus });
    }
  }

  submitForm(event: any) {
    let flag = true;
    if (!this.selectedGoalDelete) {
      let data = this.utilService.setSubmitData(this.getDataAdserver(), event);
      Object.assign(this.getDataAdserver(), data);
    } else {
      setTimeout(() => {
        flag = false;
        this.selectedGoalDelete = false;
      }, 300);
    }
    this.tab = this.tabChanged ? this.swapTab : 1;
    setTimeout(() => {
      this.goalSelection.adserver = this.adserverSelection;
      this.goalSelection.goalIndex = this.goalIndex;
      this.goalSelection.existing = this.existing;
      setTimeout(() => {
        this.hide = false;
        this.tabChanged = false;
      }, 500);
      this.goalData = this.getDataAdserver();
      if (flag) {
        this.valueUpdated.emit(true);
      }
    }, 300);
    this.hide = true;
  }

  savePresetDataToCurrentGoal(data, values, mergeTargeting = false) {
    let params = { 'depth': 1 };
    const adServer = this.adServerList.find(el => el['id'] === this.goalSelection.adserver);
    if (this.tabConfig['meta'].hasOwnProperty('goalTemplateFields') && adServer) {
      params['fields'] = this.tabConfig['meta']['goalTemplateFields'][adServer['name']];
    } else {
      console.error("goal Template fields are not configured.")
    }
    if (data && data.hasOwnProperty('id')) {
      // mergetargeting api
      this.api.getBaseURL('core/goalTemplate/'.concat(data['id'], '/?', this.api.toQueryParams(params))).subscribe(result => {
        Object.assign(result, { 'goalTemplate': data });
        let goalTemplateData = {};
        if (this.tabConfig && this.tabConfig['meta']) {
          if (this.bulkOperationType === "proposal") {
            const extraLineItemMappingForProposal = this.tabConfig['meta']['extraLineItemMappingForProposal'];
            if (extraLineItemMappingForProposal && "goalTemplateMapping" in extraLineItemMappingForProposal) {
              goalTemplateData = Utility.renameKeyWithNewName(extraLineItemMappingForProposal['goalTemplateMapping'], result);
            }
            if (extraLineItemMappingForProposal && extraLineItemMappingForProposal['lineItemDetailsExtraParams']) {
              let fields = extraLineItemMappingForProposal['lineItemDetailsExtraParams'][result.name];
              if (fields) {
                Object.assign(goalTemplateData, fields);
              }
            }
          } else {
            const extraLineItemMappingForGoal = this.tabConfig['meta']['extraLineItemMappingForGoal'];
            if (extraLineItemMappingForGoal && "goalTemplateMapping" in extraLineItemMappingForGoal) {
              goalTemplateData = Utility.renameKeyWithNewName(extraLineItemMappingForGoal['goalTemplateMapping'], result);
            }
          }
        }
        let mergeParams = {
          server_id: adServer.id,
          merge_targeting: true,
          goal_template_id: data['id'],
          get_raw_processed: true
        };
        if (this.getDataAdserver() && this.getDataAdserver().hasOwnProperty('id') && this.existingEntityBulkOperationType.toString().toLowerCase() !== 'replace') {
          Object.assign(mergeParams, { "goal_id": this.getDataAdserver()['id'] });
        }
        if (mergeTargeting) {
          this.api.lineItemMergeAPI(this.data.id, mergeParams).subscribe(async targetingMerge => {
            Object.assign(this.getDataAdserver(), values, goalTemplateData);
            Object.assign(this.getDataAdserver(), { 'targetingJSON': targetingMerge['raw'] });
            Object.assign(this.getDataAdserver(true), { 'targetingJSON': targetingMerge['processed'] });
            this.goalData = this.getDataAdserver();
            let formStatus = this.getDataAdserver().formValidationStatus;adServer['name']
            formStatus[1] = await this.wizardService.targetingValidation(this.goalData, `targeting_goal_${adServer['name']}`);
            this.isValid = formStatus;
            Object.assign(this.getDataAdserver(), { 'formValidationStatus': formStatus });
            this.valueUpdated.emit(false);
          });
        } else {
          Object.assign(this.getDataAdserver(),values, goalTemplateData);
          this.goalData = this.getDataAdserver();
          this.valueUpdated.emit(false);
        }
      });
    }
  }

  saveProcessedData(event: any) {
    if (!this.selectedGoalDelete) {
      let data = this.utilService.setSubmitData(this.getDataAdserver(true), event);
      Object.assign(this.getDataAdserver(true), data);
    }
  }

  get leadType() {
    const data = JSON.parse(sessionStorage.getItem("wizard"));
    if (data && data.hasOwnProperty('leadType') && data['leadType'].hasOwnProperty('name')) {
      return data['leadType']['name'];
    }
  }

  get formName() {
    if (this.adServerList.length > 0 && this.leadType && this.goalSelection.adserver) {
      return "bulkUploadPerGoalBasicDetail".concat("_", this.adServerList.find(el => el.id === this.goalSelection.adserver)['name'], "_", this.leadType);
    }
  }

  get adServerName() {
    return this.adServerList[this.adServerList.findIndex(el => el.id === this.goalSelection.adserver)]['name'];
  }

  showData(index) {
    this.tabChanged = true;
    this.swapTab = index;
    this.submit +=1;
    this.goalTemplateSubscription ? this.goalTemplateSubscription = null : true;
  }

  getFilteredGoalExistingORNot() {
    if (this.goalSelection.existing) {
      return this.data[this.bulkNode].filter(el => el.hasOwnProperty('id'));
    }
    return this.data[this.bulkNode].filter(el => !el.hasOwnProperty('id'));
  }

  getFilteredProcessedGoalExistingORNot() {
    if (this.goalSelection.existing) {
      return this.processedData[this.bulkNode].filter(el => el.hasOwnProperty('id'));
    }
    return this.processedData[this.bulkNode].filter(el => !el.hasOwnProperty('id'));
  }

  getGoals(index, processedGoal = false) {
    if (processedGoal) {
      if (this.processedData && this.processedData.hasOwnProperty(this.bulkNode)) {
        return this.getFilteredProcessedGoalExistingORNot().filter(id => id.server === index);
      } else {
        return [];
      }
    } else {
      if (this.data && this.data.hasOwnProperty(this.bulkNode)) {
        return this.getFilteredGoalExistingORNot().filter(id => id.server.id === index);
      } else {
        return [];
      }
    }
  }

  getDataAdserver(processedGoal = false) {
    if (this.goalSelection.adserver && this.goalSelection.goalIndex >= 0) {
      return this.getGoals(this.goalSelection.adserver, processedGoal)[this.goalSelection.goalIndex];
    }
    return {};
  }

  get targetingPreset() {
    return this.bulkOperationType === 'proposal' ? 'proposalLineItemTargetingPreset' : null;
  }

  ngOnDestroy(): void {
    if (this.goalTemplateSubscription) {
      this.goalTemplateSubscription.unsubscribe();
    }
    if (this.changeListnerSubscription) {{
      this.changeListnerSubscription.unsubscribe();
    }}
  }
}
