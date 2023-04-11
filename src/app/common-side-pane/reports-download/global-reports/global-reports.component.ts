import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-global-reports',
  templateUrl: './global-reports.component.html'
})
export class GlobalReportsComponent implements OnInit {
  @Output() close = new EventEmitter<boolean>();
  @Input() tab = 1;
  reportIDPreShow: number;

  constructor(private api: ApiService) { }

  ngOnInit() {
    if(!this.tab) {
      this.tab = 1;
    }
  }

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
