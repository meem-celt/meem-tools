import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-warnings',
  templateUrl: './warnings.component.html',
  styleUrls: ['./warnings.component.scss']
})
export class WarningsComponent implements OnInit {

  @Input() count: number;
  @Input() searchText: string;
  @Input() errorTable: any[];
  @Input() errorsData: any[];
  @Input() isErrorStateOpen: any;

  constructor() {}
  
  ngOnInit(): void {
    let table = []
    this.errorTable.map((ele)=>{
      if(ele.errorType==='warnings'){
        table.push(ele);
      }
    });
    this.errorTable = table;
  }

  toggleChevron(i,$event) {
    this.isErrorStateOpen[i] = $event;
  }
}
