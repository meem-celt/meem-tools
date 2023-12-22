import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-report-pane',
  templateUrl: './report-pane.component.html'
})
export class ReportPaneComponent implements OnInit {
  @Output() closePane = new EventEmitter<boolean>();
  @Input() tab = 0;
  data: any;
  contextualReportsPages = ['leadDetail', 'campaignDetail'];
  isContextualReportPage = false;
  contextualPageName: string;
  showAllReport = false;
  page: string
  contextName: string
  name: string
  id: number;
  formName: string

  constructor(private router: Router, private api: ApiService, private dataShare: DataShareService) { }

  ngOnInit(): void {
    let activeUrl: any;
    [activeUrl, this.id] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    activeUrl = activeUrl.split('/');
    if (this.contextualReportsPages.includes(activeUrl[activeUrl.length - 1])) {
      this.isContextualReportPage = true;
      this.page = activeUrl[activeUrl.length - 1];
      this.getData();
      this.formName = this.page + 'ReportForm';
    } else {
      this.formName = 'globalReportForm';
    }
    this.tab = this.tab ?? 0;
  }

  getData() {
    if (this.page == 'leadDetail') {
      this.contextName = 'Lead';
      this.dataShare.getStickyHeaderTitle().subscribe(result => {
        let name: string;
        if (result['title']) {
          name = result['title'];
        }
        if (result['data'] && result['data'].name) {
          name = result['data'].name;
        }
        this.data = { 'id': this.id, 'name': name };
        this.contextualPageName = name;
      });
    }

    if (this.page == 'campaignDetail') {
      this.contextName = 'campaign';
      this.dataShare.getStickyHeaderTitle().subscribe(result => {
        const name = result['tooltipText'] ? result['tooltipText'] : result['data']['name'];
        this.data = { 'id': this.id, 'name': name };
        this.contextualPageName = name;
      });
    }
  }

  markReportsRead() {
    const params = { 'content_type__model': 'reportjob' };
    lastValueFrom(this.api.putNotification('notificationData/markAllRead/?'.concat(this.api.toQueryParams(params))));
  }

  close() {
    this.closePane.emit(false);
  }
}
