import { Component, Input, OnInit } from '@angular/core';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { NotificationShare } from 'src/app/_services/notitificationShare.service';

@Component({
  selector: 'app-common-side-pane',
  templateUrl: './common-side-pane.component.html',
  styleUrls: ['./common-side-pane.component.scss']
})
export class CommonSidePaneComponent implements OnInit {
  @Input() paneType: string;
  @Input() id: string;
  @Input() data;
  isEdit = false;
  editConfig;
  isDisabled = false;
  DatatableConfig = DatatableConfig;
  showLeadSummary: boolean;
  tab: string;
  isPackage = false;
  
  constructor(private dataShare: DataShareService,private notificationShare: NotificationShare) { }

  ngOnInit(): void {

  }
  ngAfterViewInit() {
    console.log(this.paneType)
  }
  close() {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': false });

    if (this.paneType == DatatableConfig.REPORT) {
      this.notificationShare.setReports(false);
    } else if (this.paneType == DatatableConfig.REVENUEPANE && this.data['editLevel'] && this.data['editLevel'] === 'leadPage') {
      setTimeout(() => {
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': DatatableConfig.REVENUEPANE, 'id': this.data['leadId'], 'page': 'leadDetail', 'name': this.data['leadName'] });
      }, 500);
    }
  }
}
