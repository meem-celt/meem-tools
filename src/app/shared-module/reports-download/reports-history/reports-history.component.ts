import { Component, HostListener, EventEmitter, Output, Input } from '@angular/core';
import { Subject, timer, Observable } from 'rxjs';
import { debounceTime, switchMap } from 'rxjs/operators';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { NotificationShare } from 'src/app/_services/notitificationShare.service';

@Component({
  selector: 'app-reports-history',
  templateUrl: './reports-history.component.html',
  styleUrls: ['./reports-history.component.scss']
})
export class ReportsHistoryComponent {
  @Output() public openInformationID = new EventEmitter<number>();
  @Input() isContextualReport = false;
  private searchSubject: Subject<any> = new Subject();

  reportHistory = [];
  startHistory = 0;
  searchHistoryText = '';
  searchTerm = '';
  shareWithOpenID: number;
  loading: boolean = false;

  checked = [];
  showHistory: boolean = false;
  showHistoryId: number;
  params = {
    'limit': 15,
    'fields': "id,name,alias,start_date,end_date,time_updated,author,share_with,is_global_report,report_status,report_meta",
    'start': 0
  }
  isReportGenerating = false;
  private generatingReport$: Observable<{}>;

  constructor(private api: ApiService,
    private dataShare: DataShareService,
    private mixpanelService: MixpanelService,
    private notificationShare: NotificationShare) {      
    this.getHistory();
    this.searchObserver();
    this.notificationShare.getReports().subscribe(value => {
      if (value) {
        //adding a delay of 1 sec as the 'report_status' is still "generating" when FCM is triggered
        setTimeout(() => {
          this.getReportById(value)
        }, 1000);   
       }         
      });
    }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('report-history-scroll');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight) && this.startHistory !== null) {
      this.params['start'] = this.startHistory;
    }
  }

  getHistory() {
    this.loading = true;
    if (this.startHistory !== null) {
      this.api.getReportsJob('report_history', this.params).subscribe(result => {
        this.loading = false;
        if (result.length > 0) {
          this.reportHistory = this.reportHistory.concat(result);
        }
      });
    }
  }
  
  getReportById(data) {
    const index = this.reportHistory.findIndex(el => el.id.toString() === data.report_id.toString());
    if(index > -1 ) {
    let params = {
      'fields': "id,name,report_status"
    }
    params['id'] = this.reportHistory[index].id;
    this.api.getReportsJob('report_history', params).subscribe(res =>{
      if (res && res[0] && res[0].report_status ) {
          this.reportHistory[index].report_status = res[0].report_status;
      }
    });
   }     
   
  };

  getGeneratingReport(): Observable<{}> {
    return this.generatingReport$;
  }

  searchObserver() {
    this.searchSubject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.reportHistory = [];
      this.searchHistoryText = searchTextValue;
      this.params['search'] = searchTextValue;
      this.params['start'] = 0;
      this.startHistory = 0;
      this.getHistory();
    });
  }

  search() {
    this.searchSubject.next(this.searchTerm);
  }


  downloadReport(id) {
    this.mixPanelReportHistoryEvent('Download');
    const report = {
      'fields': 'id,name,report_file'
    };
    this.api.getReportsJob(id, report).subscribe(result => {
      if (result.hasOwnProperty('report_file') && result['report_file'].length > 0) {
        let a = document.createElement("a");
        document.body.appendChild(a);
        a.href = result['report_file'];
        a.click();
        document.body.removeChild(a);
      }
    });
  }

  openInformation(history) {
    if (this.shareWithOpenID === null || this.shareWithOpenID === undefined) {
      this.checked = [];
      // this.showHistory = true; // Disabling Report History as part of VPS-749
      this.showHistoryId = history.id;
      // this.openInformationID.emit(history.id);
    }
  }

  delete(id) {
    this.api.deleteReportsJob(id.toString().concat("/")).subscribe(() => {
      const index = this.reportHistory.findIndex(el => el.id === id);
      this.reportHistory.splice(index, 1);
      const i = this.checked.indexOf(id);
      this.checked.splice(index, 1);
      this.mixPanelReportHistoryEvent('Delete');
      this.dataShare.closeDialogBox();
    });
  }

  check(id) {
    if (this.checked.includes(id)) {
      const index = this.checked.indexOf(id);
      this.checked.splice(index, 1);
    } else {
      this.checked.push(id);
    }
  }

  isChecked(id) {
    if (this.checked.includes(id)) {
      return true;
    }
    return false;
  }

  bulkDelete() {
    this.api.deleteReportsJob('bulk_delete/?ids=' + this.checked.join(",")).subscribe(() => {
      this.checked.forEach(id => {
        const index = this.reportHistory.findIndex(el => el.id === id);
        this.reportHistory.splice(index, 1);
        this.checked = [];
        this.mixPanelReportHistoryEvent('Delete');
      });
      
      this.dataShare.closeDialogBox();
    });
  }

  alertConfirmDelete(id = null) {
    if (id == null) {
      this.dataShare.showDialogBox({
        icon: "icon2-warning",
        title: "Delete",
        irreversible: true,
        message: "Are you sure you want to delete the selected reports?",
        actions: [
          {
            text: "Cancel",
            class: "btn btn-light btn-lg sbh-14 d-color mr-2",
            onClick: () => {}
          }, {
            text: "Delete",
            closeable: false,
            class: "btn btn-danger sbh-14 btn-lg",
            onClick: () => {
              this.bulkDelete();
            }
          }
        ]
      });
    } else {
      this.dataShare.showDialogBox({
        icon: "icon2-warning",
        title: "Delete",
        irreversible: true,
        message: "Are you sure you want to delete this report?",
        actions: [
          {
            text: "Cancel",
            class: "btn btn-light btn-lg sbh-14 d-color mr-2",
            onClick: () => {}
          }, {
            text: "Delete",
            closeable: false,
            class: "btn btn-danger sbh-14 btn-lg",
            onClick: () => {
              this.delete(id);
            }
          }
        ]
      });
    }
  }

  // Function for Mixpanel Tracking
  mixPanelReportHistoryEvent(action: string) {
    this.mixpanelService.reportHistory(action, this.searchTerm);
  }
}
