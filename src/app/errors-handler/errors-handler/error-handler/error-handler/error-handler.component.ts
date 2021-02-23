import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';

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

  errorTable: Array<{}>;
  isErrorStateOpen = {};
  approverId;
  initialLoad = false;
  constructor(private service: ApiService,  private modalService: BsModalService) { }

  ngOnInit(): void {
    this.errorTable = [];
    this.initialLoad = true;
    for(let i=0 ; i<= 5 ; i++) {
      let group = {};
      group['name'] = 'HUL_Aug_Sept';
      group['type'] = 'LEAD';
      group['id'] = '000876';
      group['errorsCount'] = 3;
      group['lastModified'] = new Date();
      group['errorDetails'] = ['This is error 1' , 'This is error 2 whic is veryy very long.Error name should be displayed like this in this dialog' , 'This is error 3'];
      let timeStamp = ReconReportsTimeConversion.getTimeDifference(group, group['lastModified']);
      this.isErrorStateOpen[i] = true;
      this.errorTable.push(group);
      this.errorsData.push(group)
    }
  }
  
  getFilterCount(filterData) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
    return length;
  }

  onKeyUp($event) {
    
  }

  toggleChevron(i,$event) {
    this.isErrorStateOpen[i] = $event;
  }
}
