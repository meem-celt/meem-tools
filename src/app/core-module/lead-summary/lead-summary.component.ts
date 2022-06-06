import { Component, OnInit } from '@angular/core';
import { BreadcrumbService } from '../../_services/breadcrumb.service';
import { DataShareService } from '../../_services/dataShare.service';
import { Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
@Component({
  selector: 'app-lead-summary',
  templateUrl: './lead-summary.component.html',
  styleUrls: ['./lead-summary.component.scss'],
  host: {
    class: 'd-flex container-fluid'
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
  leadClickName: string;
  leadClickId: string;
  summaryPaneTab;
  editButtonToggle: boolean = false;
  leadId:string;
  goalClickId: number;
  goalPaneToggle: boolean;
  lineItemPaneToggle: boolean;
  lineItemClickId: number;
  paneData: any;
  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private clientNameConventionService: ClientNameConventionService,
    private router: Router) {
    this.dataShare.toggleEditPencilTopHeaderState(false);
    this.setTitle();

    if (this.router.url === '/core') {
      this.dataShare.getToggleAddState().subscribe(result => {
        if (this.router.url === result['activeURL']) {
          this.addButtonToggle = result['isOpened'];
          this.paneKey = result['key'];
          if (result['isOpened']) {
            document.querySelector("body").style.overflow = "hidden";
          } else {
            document.querySelector("body").style.overflow = "auto";
          }
        }
      });
    }

    this.dataShare.getApprovalPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.leadApprovalToggle = result['isOpened'];
        this.leadClickId = result['id'];
        this.leadClickName = result['name'];
        this.summaryPaneTab = result['tab'];
        this.paneData = { 'permission': result['permission'] };
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });

    this.dataShare.getGoalPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.goalPaneToggle = result['isOpened'];
        this.goalClickId = result['id'];
        this.paneData = { 'permission': result['permission'] };
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });

    this.dataShare.getLineItemPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.lineItemPaneToggle = result['isOpened'];
        this.lineItemClickId = result['id'];
        this.paneData = { 'permission': result['permission'] };
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });
    
    this.page = DatatableConfig.LEAD_SUMMARY;
  }

  ngOnInit() { }

  toggleView(event) {
    this.hide = event;
  }

  setTitle() {
    this.clientNameConventionService.getClientNameConventions().subscribe(result => {
      if (result && Array.isArray(result)) {
        const index = result.findIndex(el => el.identifiers.toLowerCase() === this.title.toLowerCase());
        if (index >= 0) {
          this.title = result[index]['value'].toString();
        }
      }
      this.dataShare.setPermission('admin');
      this.dataShare.setStickyHeaderTitle({ 'page': 'leadSummary', 'title': this.title });
      this.breadcrumbService.addBreadcrumb({ type: 'Lead Summary', label: this.title, url: this.router.url });
    }, error => {
      this.dataShare.setStickyHeaderTitle({ 'page': 'leadSummary', 'title': this.title });
      this.breadcrumbService.addBreadcrumb({ type: 'Lead Summary', label: this.title, url: this.router.url });
    });
  }
}