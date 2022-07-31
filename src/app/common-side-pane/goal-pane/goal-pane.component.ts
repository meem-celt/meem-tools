import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-goal-pane',
  templateUrl: './goal-pane.component.html',
  styleUrls: ['./goal-pane.component.scss']
})
export class GoalPaneComponent implements OnInit {
  @Output() openEditPane = new EventEmitter<any>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() isEdit: boolean;
  @Input() data: any;
  id: number;
  goal: any;
  targetingCount: number;
  targetingData: any;
  adServer: string;
  allLoaded = [false, false];
  permission: string;

  constructor(private utilService: UtilsService, private router: Router) { }

  ngOnInit(): void {
    this.id = this.data.id;
  }

  getBaseData(result: any) {
    this.goal = result;
    this.adServer = this.goal.server?.name;
    this.targetingData = this.goal.targetingJSON;
    this.permission = this.goal.current_user_permission;
    this.allLoaded[0] = true;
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

  closeNav(doRedirection = false) {
    this.closePane.emit(false);

    if (doRedirection) {
      this.router.navigate(['/core/goalDetail/', this.id]);
    }
  }
}
