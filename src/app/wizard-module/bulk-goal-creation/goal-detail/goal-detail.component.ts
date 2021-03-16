import { AfterViewInit, Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'wizard-goal-detail',
  templateUrl: './goal-detail.component.html',
  styleUrls: ['./goal-detail.component.scss']
})
export class GoalDetailComponent implements AfterViewInit, OnChanges {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Input() lineItemChanged: number;
  @Input() adserverSelection: string;
  @Input() goalIndex: number;
  @Input() data;
  goalSelection: {adserver: string, goalIndex: number} = {adserver: null, goalIndex: null};
  goalData: any = {};
  tab = 1;
  swapTab = 1;
  tabChanged = false;
  form: FormGroup;
  submit = 0;
  formName = "bulkUploadPerGoalBasicDetail";
  hide = false;
  selectGoal = false;
  showTargeting = true;
  fixedAdServerID: number;

  constructor(private api: ApiService) {
    this.getAdServerList();
  }

  ngAfterViewInit() {
    this.goalData = this.getDataAdserver();
  }

  getAdServerList() {
    this.api.getBaseURL('core/adServer/?fields=id&name__icontains=Fixed').subscribe(result => {
      if (result.results && result.results.length > 0 && result.results[0].hasOwnProperty('id')) {
        this.fixedAdServerID = result.results[0]['id']
        console.log(this.fixedAdServerID)
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue > 0) {
      this.data = changes.data.currentValue;
    }
    this.selectGoal = false;
    if (this.adserverSelection && this.goalIndex >=0) {
      if ((this.goalSelection.adserver === null || this.goalSelection.adserver === undefined) 
            && (this.goalSelection.goalIndex === null || this.goalSelection.goalIndex === undefined)) {
        this.goalSelection.adserver = this.adserverSelection;
        this.goalSelection.goalIndex = this.goalIndex;
        this.hide = true;
        setTimeout(() => {
          this.hide = false;
        }, 500);
      } else {
        if (!this.tabChanged && (this.goalIndex !== this.goalSelection.goalIndex 
                      || this.adserverSelection !== this.goalSelection.adserver)) {
          this.submit += 1;
        }
      }
    } else {
      setTimeout(() => {
        this.goalSelection.adserver = this.adserverSelection;
        this.goalSelection.goalIndex = this.goalIndex;
        this.hide = true;
      }, 300);

      this.submit += 1;
      setTimeout(() => {
        this.hide = false;
        this.selectGoal = true;
      }, 500);
    }
    if (changes.lineItemChanged && changes.lineItemChanged.currentValue && 
      changes.lineItemChanged.currentValue !== changes.lineItemChanged.previousValue) {
        if (!(this.goalSelection.goalIndex >= 0 && this.goalSelection.adserver)) {
          this.valueUpdated.emit(true);
        }
    }
  }
  
  submitForm(event) {
    Object.assign(this.getDataAdserver(), event);
    if (this.tab === this.swapTab) {
      this.tab = 1;
    } else {
      this.tab = this.swapTab;
    }
    this.valueUpdated.emit(true);
    this.hide = true;

    this.goalSelection.adserver = this.adserverSelection;
    this.goalSelection.goalIndex = this.goalIndex;
    setTimeout(() => {
      this.hide = false;
      this.tabChanged = false;
    }, 500);
    this.goalData = this.getDataAdserver();

  }

  showData(index) {
    this.tabChanged = true;
    this.swapTab = index;
    this.submit += 1;

  }

  getGoals(index) {
    if (this.data && this.data.hasOwnProperty('goals')) {
      return this.data['goals'].filter(id => id.adServer.id === index);
    } else {
      return [];
    }
  }

  getDataAdserver() {
    if (this.goalSelection.adserver && this.goalSelection.goalIndex >= 0) {
      return this.getGoals(this.goalSelection.adserver)[this.goalSelection.goalIndex];
    }
    return {};
  }
}
