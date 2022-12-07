import { Component, HostListener, EventEmitter, Output, Input, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Subject, timer, Observable } from 'rxjs';
import { debounceTime, switchMap } from 'rxjs/operators';
import { share, retry, takeUntil } from 'rxjs/operators';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-reports-history',
  templateUrl: './reports-history.component.html',
  styleUrls: ['./reports-history.component.scss']
})
export class ReportsHistoryComponent implements OnDestroy {
  @Output() openInformationID = new EventEmitter<number>();
  @Input() isContextualReport = false;
  searchSubject: Subject<any> = new Subject();
  reportHistory = [];
  startHistory = 0;
  searchHistoryText = '';
  searchTerm = '';
  shareWithOpenID: number;
  loading = false;
  checked = [];
  showHistory = false;
  showHistoryId: number;
  params = {
    'limit': 15,
    'fields': "id,name,alias,start_date,end_date,time_updated,author,share_with,is_global_report,report_status,report_meta",
    'start': 0
  }
  isReportGenerating = false;
  generatingReport: Observable<{}>;
  stopPolling: Subject<any> = new Subject();

  constructor(private api: ApiService,
    private dataShare: DataShareService,
    private mixpanelService: MixpanelService,
    private utilService: UtilsService,
    private cdr: ChangeDetectorRef) {      
     this.getHistory();
     this.searchObserver();
    
    }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('report-history-scroll');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight) && this.startHistory !== null) {
      this.params['start'] = this.startHistory;
      this.getHistory();
    }
  }
  
  getHistory() {
    this.loading = true;
    if (this.startHistory !== null) {
      this.api.getReportsJob('report_history', this.params).subscribe( result => {
        this.loading = false;
        if (result.length > 0) {
          this.reportHistory = this.reportHistory.concat(result);
          this.startHistory += 15;
          const isReportGenerating = this.reportHistory.findIndex(report => report.report_status === 'generating');
          if (isReportGenerating > -1) {
            let params = {
              'limit': 15,
              'fields': "id,name,alias,start_date,end_date,time_updated,author,share_with,is_global_report,report_status,report_meta",
              'start': 0,
              'id': this.reportHistory[isReportGenerating].id
            }
            let APICount = 0;
            this.getReport(params);
            this.getGeneratingReport().subscribe({ next: res => {
              APICount = APICount + 1;
              if (res && res[0] && res[0].report_status === 'completed') {
                if (this.reportHistory && this.reportHistory[isReportGenerating]) {
                  this.reportHistory[isReportGenerating].report_status = res[0].report_status;
                  this.stopPolling.next(null);
                  this.utilService.clearToast();
                  this.cdr.detectChanges();
                }
              }

              // If report is not generated after even 30 sec. Stop polling
              if (APICount == 60) {
                this.stopPolling.next(null);
              }
            }, error: err => {
              this.stopPolling.next(null);
            }});
          }
        } else {
          this.startHistory = null;
        }
        this.cdr.detectChanges();
      });
    }
  }

  getReport(params) {
    this.generatingReport = timer(1, 5000).pipe(
      switchMap(() => this.api.getReportsJob('report_history', params)),
      retry(),
      share(),
      takeUntil(this.stopPolling)
   );
  }

  getGeneratingReport(): Observable<{}> {
    return this.generatingReport;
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

  ngOnDestroy(): void {
    this.stopPolling.next(null); 
  }
}
