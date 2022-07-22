import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-lead-summary-pane',
  templateUrl: './lead-summary-pane.component.html'
})
export class LeadSummaryPaneComponent implements OnInit {
  @Output() openEditPane = new EventEmitter<any>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() isEdit: boolean;
  @Input() data: any;
  id: string;
  isPackage = false;
  tab: string;
  showLeadSummary: boolean;
  name: string;
  contextName: string;
  loaded = false;
  tabs: string[] = [];
  leadTab: string;
  permission: string;
  activeTabIndex = 0;
  
  constructor(private service: ApiService, private clientNameService: ClientNameConventionService,
    private utilsService: UtilsService) { }

  ngOnInit(): void {
    this.permission = this.data.permission;
    this.id = this.data.id;
    this.isPackage = this.data.isPackage;
    this.tab = this.data?.tab;
    this.showLeadSummary = this.data.showLeadSummary;
    this.contextName = this.isPackage ? 'Package' : 'Lead';
    if (this.showLeadSummary) {
      let conventionName = this.contextName;
      this.clientNameService.getClientNameConventions().subscribe(clientNameConventions => {
        if (clientNameConventions && Array.isArray(clientNameConventions)) {
          const index = clientNameConventions.findIndex(el => el.identifiers.toLowerCase() === conventionName.toLowerCase());
          if (index >= 0) {
            conventionName = clientNameConventions[index]['value'].toString();
          }
        }
        this.tabs.push(conventionName + ' Summary');
        this.leadTab = conventionName + ' Summary';
        if (!this.tab) {
          this.tab = conventionName + ' Summary';
        }
        this.setApprovals();
      });
    } else {
      this.setApprovals();
    }
    this.service.getLead(this.id, { fields: 'name' }).subscribe(res => {
      if (res) {
        this.name = res.name;
        this.loaded = true;
      }
    });
  }

  setApprovals() {
    if (!this.isPackage) {
      if (this.utilsService.isPageComponentActions('submitForApprovals')) {
        this.tabs.push('Approvals');
        if (!this.showLeadSummary && !this.tab) {
          this.tab = 'Approvals';
          this.activeTabIndex = 1;
        }
      }
    }
  }

  closeNav() {
    this.closePane.emit(false);
  }

  openEditPaneTrigger() {
    this.openEditPane.emit({ permission: this.permission });
  }
}
