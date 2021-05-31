import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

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
  loaded = false;
  isApprovalTab = false;
  constructor(private dataShare:DataShareService, private router: Router,
     private service:ApiService,  private pageConfig: PageComponentActionsService) { }

  ngOnInit(): void {
    this.service.getLead(this.leadId, { fields:'name' }).subscribe(res => {
      if(res) {
        this.name = res.name;
        this.loaded = true;
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes && changes.paneTab && changes.paneTab.currentValue !== undefined) {
      this.tab = changes.paneTab.currentValue;
    }
    if(changes && changes.leadId && changes.leadId.currentValue !== undefined) {
      this.service.getApprovalStatusByLead(changes.leadId.currentValue ).subscribe(res => {
           if(res && !res.no_approval_required) {
             this.isApprovalTab = true;
           }
      });
    }
  }

  checksubmitLeadPermission() {
    let isSubmitLeadForApprovals = false;
    this.pageConfig.getPageComponentActions().subscribe(result => {
      const isApproval = result.findIndex(el => el.name === "submitForApprovals");
      isSubmitLeadForApprovals =  isApproval > -1 ? true : false;
    }, () => {
      isSubmitLeadForApprovals = false;
    });

    return isSubmitLeadForApprovals;
  }

  closeNav() {
    this.dataShare.toggleApprovalPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
  }
}
