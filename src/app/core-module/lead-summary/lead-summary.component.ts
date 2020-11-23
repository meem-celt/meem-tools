import { Component, OnInit } from '@angular/core';
import { BreadcrumbService } from '../../_services/breadcrumb.service';
import { DataShareService } from '../../_services/dataShare.service';
import { Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { Subscription } from 'rxjs';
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
  hide = false;
  page: string;
  sticky = false;
  title = "Lead List & Summary";
  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private router: Router) {
    this.dataShare.toggleEditPencilTopHeaderState(false);
    this.dataShare.setStickyHeaderTitle({ 'ellipsesText': this.title, 'tooltipText': this.title });
    this.breadcrumbService.addBreadcrumb({type: 'Lead Summary', label: this.title, url: this.router.url });
    if (this.router.url === '/core/leadSummary') {
      this.dataShare.getToggleAddState().subscribe(result => {
        if (this.router.url === result['activeURL']) {
          this.addButtonToggle = result['isOpened'];
        }
      });
    }
    this.dataShare.getToggleSticky().subscribe(result => {
      this.sticky = result;
    });
    this.page = DatatableConfig.LEAD_SUMMARY;
  }

  ngOnInit() {
    this.dataShare.setStickyHeaderTitle({ 'ellipsesText': this.title, 'tooltipText': this.title });
  }

  toggleView(event) {
    this.hide = event;
  }
}