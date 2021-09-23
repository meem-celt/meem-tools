import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-lead-summary-pane',
  templateUrl: './lead-summary-pane.component.html',
  styleUrls: ['./lead-summary-pane.component.scss']
})
export class LeadSummaryPaneComponent implements OnInit {
  @Input() name;
  @Input() leadId;
  @Input() paneTab;
  @Input() isPackage = false;
  contextName = 'Lead';
  tab = 'leadSummary';
  loaded = false;
  isApprovalTab = false;
  editConfig: {};

  constructor(
    private dataShare:DataShareService, 
    private router: Router, 
    private utilService: UtilsService,
    private service:ApiService) { }

  ngOnInit(): void {
    if (this.isPackage) {
      this.contextName = 'Package';
      this.service.getPackage(this.leadId, { fields:'name' }).subscribe(res => {
        if(res) {
          setTimeout(() => {
            this.name = res.name;
            this.loaded = true;
          }, 100);
        }
      });
    } else {
      this.service.getLead(this.leadId, { fields:'name' }).subscribe(res => {
        if(res) {
          setTimeout(() => {
            this.name = res.name;
            this.loaded = true;
          }, 100);
        }
      });
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes.isPackage && changes.isPackage.currentValue) {
      this.isPackage = changes.isPackage.currentValue;
    }
    if (!this.isPackage) {
      if(changes.paneTab && changes.paneTab.currentValue) {
        this.tab = changes.paneTab.currentValue;
      }
      if(changes.leadId && changes.leadId.currentValue) {
        this.service.getApprovalStatusByLead(changes.leadId.currentValue ).subscribe(res => {
             if(res && !res.no_approval_required) {
               this.isApprovalTab = true;
             }
        });
      }
    }
  }

  closeNav() {
    this.dataShare.toggleApprovalPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
  }

  openEditPaneTrigger() {
    this.closeNav();
    this.utilService.setCreateEditForm(this.leadId, '/core/leadDetail', 'editLead');
  }
}