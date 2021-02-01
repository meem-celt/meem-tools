import { Component, OnInit, Input } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-lead-summary-pane',
  templateUrl: './lead-summary-pane.component.html',
  styleUrls: ['./lead-summary-pane.component.scss']
})
export class LeadSummaryPaneComponent implements OnInit {
  @Input() name;
  @Input() leadId;
  contextName = 'Lead';
  tab=1;
  constructor(private dataShare:DataShareService, private router: Router) { }

  ngOnInit(): void {
  }

  closeNav() {
    this.dataShare.toggleApprovalPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
  }
}
