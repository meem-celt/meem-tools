import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';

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
  deliveryData: any = [];
  count=0;
  private subject: Subject<any> = new Subject();
  constructor() { }

  ngOnInit(): void {
  }
  
  getFilterCount(filterData) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
    return length;
  }

  onKeyUp($event) {
    
  }
}
