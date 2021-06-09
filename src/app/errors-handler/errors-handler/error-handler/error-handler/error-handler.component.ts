import { Component, OnInit, Renderer2, ElementRef, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';
import { ErrorHandlingService } from '../../service/error-handling.service';
import { debounceTime } from 'rxjs/operators';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
@Component({
  selector: 'app-error-handler',
  templateUrl: './error-handler.component.html',
  styleUrls: ['./error-handler.component.scss']
})
export class ErrorHandlerComponent implements OnInit {
  show = false;
  searchText: string="";
  searchInput = false;
  searchShowable: boolean =  true;
  errorsData: any = [];
  count=0;
  private subject: Subject<any> = new Subject();

  errorTable = [];
  isErrorStateOpen = {};
  approverId;
  initialLoad = false;
  excludeApprovalRoutes = ['dashboard'];
  hide = false;
  @ViewChild('target') target: ElementRef;
  clientNameConventions = [];

  constructor(private errorHandling : ErrorHandlingService, private dataShare: DataShareService,
    private clientNameService: ClientNameConventionService) {
    this.errorHandling.get().subscribe(error => {
      if (error['action'] === 'add') {
          this.addError(error['data']);
      } else if(error['action'] === 'clear') {
          this.removeAllErrors();
      } else if(error['action'] === 'remove') {
        this.removeError(error['id']);
      } else if(error['action'] === 'open') {
        if(!this.show) {
          this.show = true;
        }
      } 
    });

    this.dataShare.getErrorHandlingVisible().subscribe(res => {
    this.hide = res ? true : false; 
    });

    document.documentElement.style.setProperty('--margin_right', '0px');
   }

  ngOnInit(): void {
    this.initialLoad = true;
    this.getClientNameConvention();
    let errorsTable = JSON.parse(localStorage.getItem('errorTable'));
      if(errorsTable && errorsTable.length > 0) {
        errorsTable.forEach((error,index) => {
          this.isErrorStateOpen[index] = true;
          let timeStamp = ReconReportsTimeConversion.getTimeDifference(error, error['lastModified']);
          this.appendErrorToArray(error);
        });
    }

    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
    });
  }

  ngAfterViewInit() {
    this.getClientNameConvention();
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
      }
    } else {
      this.errorTable = [];
      this.appendErrorToStartOfArray(err);
    }
    localStorage.setItem('errorTable', JSON.stringify(this.errorTable));
  }

  isErrorAlreadyExists(err) {
    return this.errorTable.findIndex(el => el.id === err.id);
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
  
  getFilterCount(filterData) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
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
    localStorage.setItem('errorTable', JSON.stringify(this.errorTable));
  }

  removeError(id){
    if(id) {
      this.errorTable = this.errorTable.filter((error) => (error.id).toString() !== id);
      this.errorsData = this.errorsData.filter((error) => (error.id).toString() !== id);
      localStorage.setItem('errorTable', JSON.stringify(this.errorTable));
    }
  }

  updateTimeStamp() {
    // update history_time 
    this.errorTable.forEach(error => {
      ReconReportsTimeConversion.getTimeDifference(error, error['lastModified']);
    });
    localStorage.setItem('errorTable', JSON.stringify(this.errorTable));
  }

  getClientNameConvention() {
    this.clientNameService.getClientNameConventions().subscribe(result => {
      if (result && Array.isArray(result)) {
        this.clientNameConventions = result;
      }
    });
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
}
