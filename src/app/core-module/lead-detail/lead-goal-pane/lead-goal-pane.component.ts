import { Component, OnInit, Input } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-lead-goal-pane',
  templateUrl: './lead-goal-pane.component.html',
  styleUrls: ['./lead-goal-pane.component.scss']
})
export class LeadGoalPaneComponent implements OnInit {
  @Input() id: number;

  constructor(private dataShare: DataShareService,
    private router: Router) { }

  ngOnInit() {
  }

  closeNav() {
    this.dataShare.toggleGoalPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }

}
