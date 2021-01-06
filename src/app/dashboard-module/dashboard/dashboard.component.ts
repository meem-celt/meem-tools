import { Component, OnInit } from '@angular/core';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { Utility } from '../../_helper/utils';
import { toDate, startOfMonth } from 'date-fns';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class DashboardComponent implements OnInit {
  sticky: boolean = false;
  expand: boolean = false;
  expandedComponent = '';
  summaryData;
  title = 'Dashboard';

  /* Params for Revenue Pipeline Widget */
  params = {
    "report_parameters": {
      "date_range": {
        "start_date": '',
        "end_date": ''
      },
      "dimensions": [
      ],
      "metrics": [
        "booked_revenue",
        "pipeline",
        "target"
      ]
    }
  }
  pipelineWidgetHeight = 196;
  pipelineWidgetHeader = {
    title: 'Revenue',
    subtitle: 'Pipeline'
  }
  pipelineWidgetMappings = [
    {
      label: 'Pipeline',
      isMain: true,
      isBar: false,
      value: 'pipeline__sum'
    },
    {
      label: 'Booked',
      isMain: false,
      isBar: true,
      value: 'booked_revenue__sum'
    },
    { 
      label: 'Target',
      isMain: false,
      isBar: false,
      value: 'target__sum'
    },
  ]

  constructor(
    private breadcrumbService: BreadcrumbService,
    private service: ApiService,
    private router: Router,
    private dataShare: DataShareService
  ) {
    // Set start and end dates
    this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
    this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
  }

  handleExpandDashboardGraph(event) {
    setTimeout(() => {
      this.expand = event.expand;
      this.expandedComponent = event.component;
    }, 100);
  }

  ngOnInit() {
    document.documentElement.style.setProperty('--backgroundImageHeight', "0px");
    document.getElementsByTagName('body')[0].style.backgroundColor = '#1a1c2a';
    document.getElementById('footer-text').classList.remove('d-color');
    document.getElementById('footer-text').classList.add('l-color');
    this.dataShare.setStickyHeaderTitle({ 'page': 'dashboard', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: 'Dashboard', label: this.title, url: this.router.url });
    this.getPipelineWidgetData();
  }

  getPipelineWidgetData() {
    this.service.getDashboardMetrics(this.params).subscribe((result) => {
      if (Array.isArray(result) && result.length === 0) {
        this.summaryData = [];
      } else {
        if (typeof result === "object" && !Array.isArray(result) && result !== null) {
          result = [result];
        }
        this.summaryData = result[0];
      }
    })
  }

  ngOnDestroy() {
    const tooltip = document.getElementsByClassName("chartist-tooltip db-tooltip");
    for (let i = 0; i < tooltip.length; i++) {
      tooltip[i].remove();
    }
    document.getElementsByTagName('body')[0].style.backgroundColor = '#dfdfe6';
    document.getElementById('footer-text').classList.remove('l-color');
    document.getElementById('footer-text').classList.add('d-color');
  }
}
