import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { NotificationShare } from 'src/app/_services/notitificationShare.service';

@Component({
  selector: 'app-common-side-pane',
  templateUrl: './common-side-pane.component.html',
  styleUrls: ['./common-side-pane.component.scss']
})
export class CommonSidePaneComponent implements OnInit {
  @Input() paneData: any;
  @Input() expandSidePane: boolean;
  id: string;
  isEdit = false;
  editConfig;
  isDisabled = false;
  DatatableConfig = DatatableConfig;
  showLeadSummary: boolean;
  tab: string;
  isPackage = false;
  paneType: string;

  constructor(private dataShare: DataShareService,
    private notificationShare: NotificationShare,
    private cdr: ChangeDetectorRef,
    private formUtilService: FormUtilService) { }

  ngOnInit(): void {
    if (this.paneData) {
      this.paneType = this.paneData['paneType'];
      this.id = this.paneData['id'];
    }
    this.cdr.detectChanges();
  }

  getEntryLevel(entryLevel: string) {
    if (entryLevel == 'Lead') {
      return 'leadDetail';
    } else if (entryLevel == 'Campaign') {
      return 'campaignDetail';
    }
  }

  async toggleEdit(config) {
    if (!this.isDisabled) {
      this.isDisabled = true;
      if (config && config.type) {
        let editData = {
          id: this.id,
          key: config.key
        };
        this.formUtilService.setCreateEntityForm(config, true, editData, {});
      }

      setTimeout(() => {
        this.isDisabled = false;
      }, 2000);
    }
  }

  openEditPane($event?: any) {
    this.close();
    if ($event) {
      this.toggleEdit($event)
    }
  }

  close() {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': false });
    if (this.paneType == DatatableConfig.REPORT) {
      this.notificationShare.setReports(false);
    } else if (this.paneType == DatatableConfig.REVENUEPANE && this.paneData['editLevel']) {
      setTimeout(() => {
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': DatatableConfig.REVENUEPANE, 'id': this.paneData['editLevelId'], 'page': this.getEntryLevel(this.paneData['editLevel']), 'name': this.paneData['editLevelName'] });
      }, 500);
    }
  }
}
