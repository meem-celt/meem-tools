import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'app-lead-summary',
  templateUrl: './lead-summary.component.html',
  styleUrls: ['./lead-summary.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class LeadSummaryComponent implements OnInit {
  expandRevenue = false;
  hide = false;
  page: string;
  title = "Lead List & Summary";
  expanded = false;
  newSerializedData: any[] = [];
  
  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private service: ApiService) { }

  ngOnInit(): void { 
    this.setTitle();
    this.page = DatatableConfig.LEAD_SUMMARY;
  }

  toggleView(event) {
    this.hide = event;
  }

  setTitle() {
    this.service.getConfiguration('type=ClientNameConvention').subscribe({ next: result => {
      let clientNameConventions = result?.[0]?.config;
      if (clientNameConventions && Array.isArray(clientNameConventions)) {
        const index = clientNameConventions.findIndex(el => el.identifier.toLowerCase() === this.title.toLowerCase());
        if (index >= 0) {
          this.title = clientNameConventions[index]['value'].toString();
        }
      }
      this.dataShare.setPermission('admin');
    }, complete: () => {
      this.dataShare.setStickyHeaderTitle({ 'page': 'leadSummary', 'title': this.title });
      this.breadcrumbService.addBreadcrumb({ type: 'Lead Summary', label: this.title, url: this.router.url });
      this.getDashboard();
      this.cdr.detectChanges();
    }});
  }

  getDashboard() {
    this.service.getConfiguration('type=Card&name__in=' + 'Revenue Summary-Lead Pane').subscribe({
      next: cards => {
        if (cards.length) {
          this.newSerializedData = [cards[0].config];
          this.cdr.detectChanges();
        } else {
          this.router.navigateByUrl('systems/pageNotFound', { replaceUrl: true });
        }
      }, error: error => {
        this.router.navigateByUrl('systems/pageNotFound', { replaceUrl: true });
      }
    });
  }
}
