import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-errors',
  templateUrl: './errors.component.html',
  styleUrls: ['./errors.component.scss']
})
export class ErrorsComponent implements OnInit {

  @Input() count: number;
  @Input() searchText: string;
  @Input() errorTable: any[];
  @Input() errorsData: any[];
  @Input() isErrorStateOpen: any;
  constructor() {
  }

  ngOnInit(): void {
    let table = []
    this.errorTable.map((ele)=>{
      if(ele.errorType==='errors'){
        table.push(ele);
      }
    });
    this.errorTable = table;
  }

  toggleChevron(i,$event) {
    this.isErrorStateOpen[i] = $event;
  }
}
