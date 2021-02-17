import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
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
  @Input() paneTab;
  contextName = 'Lead';
  tab='leadSummary';
  constructor(private dataShare:DataShareService, private router: Router) { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes && changes.paneTab && changes.paneTab.currentValue !== undefined) {
      this.tab = changes.paneTab.currentValue;
    }
  }

  closeNav() {
    this.dataShare.toggleApprovalPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
  }
}
