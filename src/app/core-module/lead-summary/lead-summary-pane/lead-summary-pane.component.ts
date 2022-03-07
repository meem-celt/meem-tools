import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { FormUtilService } from 'src/app/_services/form-util.service';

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
  showLeadSummary: boolean = true;
  editConfig: {};

  constructor(private dataShare: DataShareService,
    private router: Router,
    private service: ApiService, 
    private formUtilService: FormUtilService) {
    this.dataShare.getApprovalPane().subscribe(result => {
      if (result['page'] === 'leadDetails') {
        this.showLeadSummary = false;
      }
    });
  }

  ngOnInit(): void {
    this.service.getLead(this.leadId, { fields: 'name' }).subscribe(res => {
      if (res) {
        setTimeout(() => {
          this.name = res.name;
          this.loaded = true;
        }, 100);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.paneTab && changes.paneTab.currentValue !== undefined) {
      this.tab = changes.paneTab.currentValue;
    }
    if (changes && changes.leadId && changes.leadId.currentValue !== undefined) {
      this.service.getApprovalStatusByLead(changes.leadId.currentValue).subscribe(res => {
        if (res && !res.no_approval_required) {
          this.isApprovalTab = true;
        }
      });
    }
  }

  getCopyIcon() {
    return document.getElementById('copy').matches(':hover') ? './assets/icons/CopyWhite.svg': './assets/icons/Copy.svg'
  }

  testCopy(event) {
    console.log(event, 'copied');
  }

  closeNav() {
    this.dataShare.toggleApprovalPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
  }

  openEditPaneTrigger() {
    this.closeNav();
    this.formUtilService.setCreateEditForm(this.leadId, '/core/leadDetail');
  }
}