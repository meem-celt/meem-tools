import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-goal-pane',
  templateUrl: './goal-pane.component.html',
  styleUrls: ['./goal-pane.component.scss']
})
export class GoalPaneComponent implements OnInit {
  @Output() openEditPane = new EventEmitter<boolean>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() isEdit: boolean;
  @Input() data: any;
  id: number;
  goal: any;
  goalSummaryCount;
  goalSummary;
  goalLoaded = false;
  metaLoaded = false;
  goalSummaryLoaded = false;
  adServer: string;

  constructor(private utilService: UtilsService, private service: ApiService, private router: Router) { }

  ngOnInit(): void {
    this.getBaseData();
    this.getTargetingData();
  }

  getBaseData() {
    this.id = this.data.id;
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

  closeNav(doRedirection: Boolean = false) {
    this.closePane.emit(false);

    if(doRedirection) {
      this.router.navigate(['/core/goalDetail/', this.id]);
    }
  }

  openEditPaneTrigger() {
    this.openEditPane.emit(false);
  }
}
