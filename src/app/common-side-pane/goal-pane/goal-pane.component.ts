import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-goal-pane',
  templateUrl: './goal-pane.component.html',
  styleUrls: ['./goal-pane.component.scss']
})
export class GoalPaneComponent implements OnChanges {
  @Output() openEditPane = new EventEmitter<boolean>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() id: number;
  @Input() isEdit: boolean;
  goal: any;
  goalSummaryCount;
  goalSummary;
  goalLoaded = false;
  metaLoaded = false;
  goalSummaryLoaded = false;
  adServer: string;

  constructor(private utilService: UtilsService, private service: ApiService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.id && changes.id.currentValue !== undefined) {
      this.getBaseData();
      this.getTargetingData();
    }
  }

  getBaseData() {
    const params = { 'fields': 'id,name,server,revenue,object_state', 'depth': 1 };
    this.service.getGoal(this.id.toString(), params).subscribe(result => {
      this.goal = result;
      this.adServer = this.goal?.server?.name;
      this.goalLoaded = true;
      this.metaLoaded = true;
    });
  }
 
  getTargetingData() {
    this.service.getGoalTargetingData(this.id).subscribe((result: any) => {
      if (result) {
        this.goalSummaryCount = Object.keys(result).length;
        this.goalSummary = result;
        this.goalSummaryLoaded = true;
      }
    });
  }

  getTitleState(state: any) {
    if (state.name === 'Live' || state.name === 'Completed' || state.name === 'Paused' || state.name === 'Active') {
      return true;
    } else {
      return false;
    }
  }

  getCapitalized(str: string) {
    return this.utilService.getStrWithoutUnderscores(str);
  }

  close() {
    this.closePane.emit(false);
  }

  openEditPaneTrigger() {
    this.openEditPane.emit(false);
  }
}
