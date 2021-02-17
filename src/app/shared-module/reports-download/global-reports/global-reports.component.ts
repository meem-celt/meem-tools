import { Component, EventEmitter, Output } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-global-reports',
  templateUrl: './global-reports.component.html',
  styleUrls: ['./global-reports.component.scss']
})
export class GlobalReportsComponent {
  @Output() public close = new EventEmitter<boolean>();

  tab = 1;
  reportIDPreShow: number;

  constructor(private api: ApiService) { }

  closePane() {
    this.close.emit(true);
  }

  submitReport(ev) {
    if (ev) {
      this.tab = 2;
    }
  }

  markReportsRead() {
    const params = { 'content_type__model': 'reportjob' };
    this.api.putNotification('notificationData/markAllRead/?'.concat(this.api.toQueryParams(params))).subscribe();
  }

  showInformation(id) {
    this.tab = 1;
    this.reportIDPreShow = id;
  }
}
