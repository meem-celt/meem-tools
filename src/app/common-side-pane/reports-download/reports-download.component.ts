import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-reports-download',
  templateUrl: './reports-download.component.html',
  styleUrls: ['./reports-download.component.scss']
})
export class ReportsDownloadComponent implements OnInit {
  @Input() currentTab;
  @Output() closePane = new EventEmitter<boolean>();
  @Input() data: any;
  contextualReportsPages = ['leadDetail', 'campaignDetail'];
  isContextualReportPage = false;
  contextualReportParams: any;
  contextualPageName: string;
  showAllReport = false;

  constructor(private router: Router) { }

  ngOnInit() {
    let activeUrl;
    let id;
    [activeUrl, id] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    activeUrl = activeUrl.split('/');
    if (this.contextualReportsPages.includes(activeUrl[activeUrl.length-1])) {
      this.isContextualReportPage = true;
      this.contextualReportParams = { 'page': activeUrl[activeUrl.length-1], 'id': id };
    }
  }

  close() {
    this.closePane.emit(false);
  }
}
