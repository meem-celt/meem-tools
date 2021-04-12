import { Component, OnInit } from '@angular/core';
import { BreadcrumbService } from '../../_services/breadcrumb.service';
import { DataShareService } from '../../_services/dataShare.service';
import { Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
@Component({
  selector: 'app-lead-summary',
  templateUrl: './lead-summary.component.html',
  styleUrls: ['./lead-summary.component.scss'],
  host: {
      class:'d-flex container-fluid'
  }
})
export class LeadSummaryComponent implements OnInit {
  expandRevenue: boolean = false;
  addButtonToggle: boolean;
  leadApprovalToggle: boolean;
  hide = false;
  page: string;
  title = "Lead List & Summary";
  paneKey: string;
  leadClickName:string;
  leadClickId:string;
  summaryPaneTab;


  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private router: Router) {
    this.dataShare.toggleEditPencilTopHeaderState(false);
    this.breadcrumbService.addBreadcrumb({type: 'Lead Summary', label: this.title, url: this.router.url });
    if (this.router.url === '/core') {
      this.dataShare.getToggleAddState().subscribe(result => {
        if (this.router.url === result['activeURL']) {
          this.addButtonToggle = result['isOpened'];
          this.paneKey = result['key'];
        }
      });
    }

    this.dataShare.getApprovalPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
           this.leadApprovalToggle = result['isOpened'];
           this.leadClickId = result['id'];
           this.leadClickName = result['name'];
           this.summaryPaneTab = result['tab'];
      }   
    });

    this.page = DatatableConfig.LEAD_SUMMARY;
  }

  ngOnInit() {
    localStorage.removeItem('leadId');
    this.dataShare.setStickyHeaderTitle({ 'page': 'leadSummary', 'title': this.title });
  }

  toggleView(event) {
    this.hide = event;
  }
}