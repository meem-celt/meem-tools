import { AfterViewInit, Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import { pairwise, startWith } from 'rxjs/operators';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'wizard-goal-detail',
  templateUrl: './goal-detail.component.html',
  styleUrls: ['./goal-detail.component.scss']
})
export class GoalDetailComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Output() public formValid = new EventEmitter<boolean>(false);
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

  bulkNode = 'goals';
  goalSelection: { adserver: any, goalIndex: number, existing: boolean } = { adserver: null, goalIndex: null, existing: null };
  goalData: any = {};
  tab = 1;
  swapTab = 1;
  tabChanged = false;
  form: FormGroup;
  submit = 0;
  hide = false;
  selectGoal = true;
  showTargeting = true;
  adServerList = [];
  fixedAdServerID: number;
  goalTemplateSubscription: Subscription;
  currentGoalTemplateSelected = {};

  constructor(private api: ApiService, private dataShare: DataShareService) {
    this.getAdServerList();
  }

  ngAfterViewInit() {
    this.goalData = this.getDataAdserver();
  }

  listen(event) {
    this.form = event;
    if (event.controls.hasOwnProperty('goalTemplate')) {
      this.goalTemplateSubscription = event.controls['goalTemplate'].valueChanges
        .pipe(startWith(1), pairwise()).subscribe(
          ([prevValue, selectedValue]) => {
            if ((prevValue === 1 && !selectedValue) || (prevValue && selectedValue && prevValue.hasOwnProperty('id') 
                          && selectedValue.hasOwnProperty('id') && prevValue.id !== selectedValue.id)
                          ||  (!prevValue && selectedValue && selectedValue.hasOwnProperty('id'))) {
                            let values = Object.assign({}, event.value);
                            // this.savePresetDataToCurrentGoal(selectedValue, values);
              if (selectedValue && selectedValue !== this.currentGoalTemplateSelected) {
                this.currentGoalTemplateSelected = selectedValue;
                this.dataShare.showDialogBox({
                  icon: "icon2-warning",
                  title: "Alert",
                  irreversible: true,
                  isBackdropDisabled: true,
                  message: "Are you sure you want to the merge targeting?",
                  actions: [
                    {
                      text: "No",
                      class: "btn btn-light btn-lg sbh-14 d-color mr-2",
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
          }
        );
    }
  }

  getAdServerList() {
    this.api.getBaseURL('core/adServer/?fields=id,name&ordering=id').subscribe(result => {
      if (result.results && result.results.length > 0 && result.results[0].hasOwnProperty('id')) {
        this.adServerList = result.results;
        this.fixedAdServerID = this.adServerList.find(adServer => adServer.name.toLowerCase().includes('fixed'));
        if (this.fixedAdServerID && this.fixedAdServerID.hasOwnProperty('id')) {
          this.fixedAdServerID = this.fixedAdServerID['id'];
        } else {
          this.fixedAdServerID = null;
        }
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
    if (this.adserverSelection && this.goalIndex >= 0) {
      if ((this.goalSelection.adserver === null || this.goalSelection.adserver === undefined)
        && (this.goalSelection.existing === null || this.goalSelection.existing === undefined)
        && (this.goalSelection.goalIndex === null || this.goalSelection.goalIndex === undefined)) {
        this.goalSelection.adserver = this.adserverSelection;
        this.goalSelection.goalIndex = this.goalIndex;
        this.goalSelection.existing = this.existing;
        this.hide = true;
        setTimeout(() => {
          this.tab = 1;
          this.hide = false;
          this.selectGoal = false;
        }, 500);
      } else {
        if (!this.tabChanged && (this.goalIndex !== this.goalSelection.goalIndex
          || this.adserverSelection !== this.goalSelection.adserver
          || this.existing !== this.goalSelection.existing)) {
          this.submit += 1;
        }
      }
    } else {
      setTimeout(() => {
        this.goalSelection.adserver = this.adserverSelection;
        this.goalSelection.goalIndex = this.goalIndex;
        this.goalSelection.existing = this.existing;
        this.hide = true;
      }, 300);

      this.submit += 1;
      setTimeout(() => {
        this.tab = 1;
        this.selectGoal = true;
        this.hide = false;
      }, 500);
    }
    if (changes.lineItemChanged && changes.lineItemChanged.currentValue &&
      changes.lineItemChanged.currentValue !== changes.lineItemChanged.previousValue) {
      if (!(this.goalSelection.goalIndex >= 0 && this.goalSelection.adserver)) {
        this.valueUpdated.emit(true);
      }
    }
  }

  statusUpdate(event) {
    if (!this.selectedGoalDelete) {
      if (this.tab === 1) {
        Object.assign(this.getDataAdserver(), { 'formValidationStatus': event ? 'completed' : 'pending completion' });
      }
    }
  }

  submitForm(event) {
    let flag = true;
    if (!this.selectedGoalDelete) {
      if (this.tab === 1) {
        Object.assign(event, { 'formValidationStatus': this.form ? this.form.valid ? 'completed' : 'pending completion' : 'pending completion' });
      }
      Object.assign(this.getDataAdserver(), event);
    } else {
      setTimeout(() => {
        flag = false;
        this.selectedGoalDelete = false;
      }, 300);
    }
    if (this.tab === this.swapTab) {
      this.tab = 1;
    } else {
      this.tab = this.swapTab;
    }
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
        Object.assign(result, {'goalTemplate': data});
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
        if (this.getDataAdserver() && this.getDataAdserver().hasOwnProperty('id')) {
          Object.assign(mergeParams, {"goal_id": this.getDataAdserver()['id']});
        }
        if (mergeTargeting) {
          this.api.lineItemMergeAPI(this.data.id, mergeParams).subscribe(targetingMerge => {
            Object.assign(this.getDataAdserver(), goalTemplateData);
            Object.assign(this.getDataAdserver(), {'targetingJSON': targetingMerge['raw']});
            Object.assign(this.getDataAdserver(true), {'targetingJSON': targetingMerge['processed']});
            this.goalData = this.getDataAdserver();
            this.valueUpdated.emit(false);
          });
        } else {
          Object.assign(this.getDataAdserver(), goalTemplateData);
          this.goalData = this.getDataAdserver();
          this.valueUpdated.emit(false);
        }
        

      });
    }
  }

  saveProcessedData(event) {
    if (!this.selectedGoalDelete) {
      Object.assign(this.getDataAdserver(true), event);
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
    this.submit += 1;
    this.dataShare.setLoaderState({ loading: true });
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

  ngOnDestroy(): void {
    if (this.goalTemplateSubscription) {
      this.goalTemplateSubscription.unsubscribe();
    }
  }
}
