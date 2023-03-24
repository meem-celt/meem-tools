import { Component, OnInit, ElementRef, ViewChild, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';
import { debounceTime } from 'rxjs/operators';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
@Component({
  selector: 'app-error-handler',
  templateUrl: './error-handler.component.html',
  styleUrls: ['./error-handler.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ErrorHandlerComponent implements OnInit {
  show = false;
  searchText: string="";
  searchInput = false;
  searchShowable: boolean =  true;
  tab = 'errors';
  errorsData: any = [];
  count = 0;
  subject: Subject<any> = new Subject();
  errorTable = [];
  isErrorStateOpen = {};
  approverId;
  initialLoad = false;
  excludeApprovalRoutes = ['dashboard'];
  hide = false;
  @ViewChild('target') target: ElementRef;
  clientNameConventions = [];
  pageTitle: string;
  newLoad = true;
  tabs = ['Errors', 'Warnings'];
  icons = ['<span class="icon3-warning mr-2" style="font-size: 16px;"><span class="path1"></span><span class="path2"></span><span class="path3"></span></span>',
    '<span class="icon3-warning-circle mr-2" style="font-size: 16px;"><span class="path1"></span><span class="path2"></span><span class="path3"></span></span>']

  constructor(public errorHandling: ErrorHandlingService, private dataShare: DataShareService,
    private utilService: UtilsService, private mixpanelService: MixpanelService,
    private cdr: ChangeDetectorRef) {
    this.errorHandling.get().subscribe(error => {
      if (error['action'] === 'add') {
        this.addError(error['data']);
        this.openErrorComponent();
      } else if (error['action'] === 'clear') {
        this.removeAllErrors();
      } else if (error['action'] === 'remove') {
        this.removeError(error['id']);
      } else if (error['action'] === 'open') {
        this.openErrorComponent();
      }
    });
    document.documentElement.style.setProperty('--margin_right', '0px');
    let errorsTable = JSON.parse(sessionStorage.getItem('errorTable'));
    if (errorsTable && errorsTable.length > 0) {
      errorsTable.forEach((error, index) => {
        this.isErrorStateOpen[index] = true;
        let timeStamp = ReconReportsTimeConversion.getTimeDifference(error, error['lastModified']);
        this.appendErrorToArray(error);
      });
    }
  }

  ngOnInit(): void {
    this.initialLoad = true;
    this.clientNameConventions = this.utilService.checkForClientNameConvention();

    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
    });

    this.dataShare.getStickyHeaderTitle().subscribe(result => {
      if (result['title']) {
        this.pageTitle = result['title'];
      } else if (result['name']) {
        this.pageTitle = result['name'];
      } else if (result['data']) {
        this.pageTitle = result['data']['name'];
      }
    });
  }

  ngAfterViewInit() {
    this.clientNameConventions = this.utilService.checkForClientNameConvention();
    if(this.target) {
      let targetStyle =  window.getComputedStyle(this.target.nativeElement, null);
      let margin = targetStyle.getPropertyValue("margin-right");
      if(margin) {
        // add 50px  for smaller screens
        margin = margin === '0px' ? '50px' : margin;
        document.documentElement.style.setProperty('--margin_right', margin);
      }
    }
  }

  addError(err) {
    let timeStamp = ReconReportsTimeConversion.getTimeDifference(err, err['lastModified']);
    if(this.errorTable) {
      if(this.isErrorAlreadyExists(err) === -1) {
        this.appendErrorToStartOfArray(err);
      } else {
        const data = this.errorTable[this.isErrorAlreadyExists(err)]
        if (data['errorDetails'] && err['errorDetails']) {
          this.setClientNameConvention(err);
          const isErrArraySame = (data['errorDetails'].length == err['errorDetails'].length) && data['errorDetails'].every((element, index) => {
            return element === err['errorDetails'][index];
          });
          if (!isErrArraySame) {
            this.removeError(err['id'].toString());
            this.appendErrorToStartOfArray(err);
          }
        }
      }
    } else {
      this.errorTable = [];
      this.appendErrorToStartOfArray(err);
    }
    this.cdr.detectChanges();
    sessionStorage.setItem('errorTable', JSON.stringify(this.errorTable));
    this.errorTable = JSON.parse(sessionStorage.getItem('errorTable'));

    if (this.errorTable && this.errorTable.length > 0 && this.newLoad) {
      this.mixpanelEvent('errorEvent', 'Load');
      this.newLoad = false;
    }
  }

  isErrorAlreadyExists(err) {
    return this.errorTable.findIndex(el => el.id === err.id && el.errorType === err.errorType);
  }
  
  setClientNameConvention(err) {
    if(err && err.errorDetails && Array.isArray(err.errorDetails) && err.errorDetails.length > 0) {
      if(this.checkForClientNameConvention(err.errorDetails)) {
        err.errorDetails = this.checkForClientNameConvention(err.errorDetails);
      }
    }
  }
  appendErrorToArray(err) {
    this.setClientNameConvention(err);
    this.errorTable.push(err);
    this.errorsData.push(err);
  }

  appendErrorToStartOfArray(err) {
    this.setClientNameConvention(err);
    this.errorTable.unshift(err);
    this.errorsData.unshift(err);
  }

  getFilterCount(filterData,type) {
    let count = filterData.filter(function(item){
      return item.errorType === type;
    }).length;
    const length = filterData[0] !== -1 ? count : 0;
    return length;
  }

  onKeyUp(searchTextValue: string) {
    this.subject.next(searchTextValue);
  }

  toggleChevron(i,$event) {
    this.isErrorStateOpen[i] = $event;
  }

  removeAllErrors() {
    this.errorTable = [];
    this.errorsData = [];
    sessionStorage.setItem('errorTable', JSON.stringify(this.errorTable));
    this.newLoad = true;
  }

  removeError(id){
    if(id) {
      this.errorTable = this.errorTable.filter((error) => (error.id).toString() !== id);
      this.errorsData = this.errorsData.filter((error) => (error.id).toString() !== id);
      sessionStorage.setItem('errorTable', JSON.stringify(this.errorTable));
      if (this.errorTable.length === 0) {
        this.newLoad = true;
      }
      this.cdr.detectChanges();
    }
  }

  updateTimeStamp() {
    // update history_time 
    this.errorTable.forEach(error => {
      ReconReportsTimeConversion.getTimeDifference(error, error['lastModified']);
    });
    sessionStorage.setItem('errorTable', JSON.stringify(this.errorTable));
    this.mixpanelEvent('errorEvent', this.show ? 'Open' : 'Close');
  }

  filterErrors(type) {
    let table = [];
    this.errorTable.map((ele)=>{
      if(ele.errorType===type){
        table.push(ele);
      }
    });
    return table;
  }

  checkForClientNameConvention(errorDetails) {
    if (this.clientNameConventions && this.clientNameConventions.length > 0) {
      errorDetails = errorDetails.map(error => {
        if (error) {
          let errArr = error.split(" ");
          this.clientNameConventions.findIndex((el, index) => {
            if (errArr.includes(el.identifiers.toLowerCase()) || errArr.includes(el.identifiers)
              || errArr.includes(el.identifiers.charAt(0).toUpperCase() + el.identifiers.slice(1))) {

              if (errArr.indexOf(el.identifiers.charAt(0).toUpperCase() + el.identifiers.slice(1) > -1)) {
                let strIndex = errArr.indexOf(el.identifiers.charAt(0).toUpperCase() + el.identifiers.slice(1));
                errArr[strIndex] = this.clientNameConventions[index]['value'].toString();
              }

              if (errArr.indexOf(el.identifiers.toLowerCase())) {
                let strIndex = errArr.indexOf(el.identifiers.toLowerCase());
                errArr[strIndex] = this.clientNameConventions[index]['value'].toString();
              }

              if (errArr.indexOf(el.identifiers)) {
                let strIndex = errArr.indexOf(el.identifiers);
                errArr[strIndex] = this.clientNameConventions[index]['value'].toString();
              }
            }
          });
          error = errArr.join(' ');
          return error;
        }
      });
      return errorDetails;
    }
  }

  changeTab(tab: string) {
    this.tab = tab;
    this.mixpanelEvent('tabClick', tab);
  }

  openErrorComponent() {
    if (!this.show) {
      this.show = true;
      this.cdr.detectChanges();
    }
    this.tab = this.getFilterCount(this.errorsData, 'errors') ? 'errors' : 'warnings';
  }

  // Function for Mixpanel Tracking
  mixpanelEvent(event: string, type: string) {
    if (event == 'tabClick') {
      this.mixpanelService.errorTabClickedEvent(type);
    } else {
      let id = this.utilService.getIdFromRoute();
      this.mixpanelService.errorEvent(this.pageTitle, id, type);
    }
  }
}
