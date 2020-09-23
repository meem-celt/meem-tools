import { Component, OnInit, Input, AfterViewInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-lead-goal-pane',
  templateUrl: './lead-goal-pane.component.html',
  styleUrls: ['./lead-goal-pane.component.scss']
})
export class LeadGoalPaneComponent implements AfterViewInit {
  @Input() id: number;
  goal: any;
  meta: any;
  goalSummaryCount = 0;
  goalSummary;

  constructor(private dataShare: DataShareService,
    private router: Router,
    private service: ApiService) { }

  ngAfterViewInit() {
    this.getMeta();
    this.getBaseData();
    this.getTargetingData();
  }

  closeNav() {
    this.dataShare.toggleGoalPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }

  getBaseData() {
    const params = {'fields': 'id,name,server,revenue', 'depth': 1};
    this.service.getGoal(this.id.toString(), params).subscribe(result => {
      this.goal = result;
    });
  }

  getMeta() {
    this.service.getGoal(this.id.toString().concat('/get_pane_meta')).subscribe(result => {
      this.meta = result;
    });
  }

  navigateToGoalDetail() {
    this.router.navigateByUrl('core/goalDetail/' + this.id);
  }
 
  getTargetingData() {
    this.service.getGoalDetailSummary(this.id)
      .subscribe((result: any) => {
        if (result) {
          this.goalSummary = result;
        }
      })
  }
}
