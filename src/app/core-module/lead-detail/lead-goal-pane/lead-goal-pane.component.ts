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
  meta: any;

  constructor(private dataShare: DataShareService,
    private router: Router,
    private service: ApiService) { }

  ngAfterViewInit() {
    this.getMeta();
  }

  closeNav() {
    this.dataShare.toggleGoalPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }

  getMeta() {
    this.service.getGoal(this.id.toString().concat('/get_pane_meta')).subscribe(result => {
      this.meta = result;
    });
  }

}
