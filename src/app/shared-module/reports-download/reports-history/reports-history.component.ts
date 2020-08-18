import { Component, HostListener, EventEmitter, Output } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-reports-history',
  templateUrl: './reports-history.component.html',
  styleUrls: ['./reports-history.component.scss']
})
export class ReportsHistoryComponent {
  @Output() public openInformationID = new EventEmitter<number>();

  reportHistory = [];
  startHistory = 0;
  searchHistoryText = '';
  shareWithOpenID: number;
  apiCall = false;

  constructor(private api: ApiService) {
    this.getHistory({ 'start': 0 });
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('report-history-scroll');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight)) {
      this.getHistory({ 'start': this.startHistory });
    }
  }

  getHistory(params = {}) {
    params['limit'] = 15;
    params['fields'] = 'id,name,alias,start_date,end_date,time_updated,author,share_with,is_global_report,report_status';
    if (!this.apiCall) {
      this.apiCall = true;
      if (this.startHistory !== null) {
        this.api.getReportsJob('report_history', params).subscribe(result => {
          this.apiCall = false;
          if (result.length > 0) {
            this.reportHistory = this.reportHistory.concat(result);
            this.startHistory += 15;
          } else {
            this.startHistory = null;
          }
        });
      }
    }
  }


  downloadReport(id) {
    const report = {
      'fields': 'id,name,report_file'
    };
    this.api.getReportsJob(id, report).subscribe(result => {
      let a = document.createElement("a");
      document.body.appendChild(a);
      a.href = result['report_file'];
      a.click();
      document.body.removeChild(a);
    });
  }

  openInformation(history) {
    if (history.is_global_report) {
      this.openInformationID.emit(history.id);
    }
  }
}
