import { Component, ChangeDetectorRef, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';

@Component({
  selector: 'app-lead-summary',
  templateUrl: './lead-summary.component.html',
  styleUrls: ['./lead-summary.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-flex container-fluid'
  }
})
export class LeadSummaryComponent implements OnInit {
  expandRevenue = false;
  hide = false;
  page: string;
  title = "Lead List & Summary";
  
  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private cdr: ChangeDetectorRef,
    private clientNameConventionService: ClientNameConventionService,
    private router: Router) { }

  ngOnInit(): void { 
    this.setTitle();
    this.page = DatatableConfig.LEAD_SUMMARY;
  }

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
    }, () => {
      this.cdr.detectChanges();
    });
  }
}
