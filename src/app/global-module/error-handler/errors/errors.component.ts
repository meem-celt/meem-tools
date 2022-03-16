import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-errors',
  templateUrl: './errors.component.html',
  styleUrls: ['./errors.component.scss']
})
export class ErrorsComponent implements OnInit {
  @Input() tab: string;
  @Input() count: number;
  @Input() searchText: string;
  @Input() errorTable: any[];
  @Input() errorsData: any[];
  @Input() isErrorStateOpen: boolean[];

  ngOnInit(): void {
    let table = []
    this.errorTable.map((ele) => {
      if (ele.errorType === this.tab) {
        table.push(ele);
      }
    });
    this.errorTable = table;
  }

  toggleChevron(i: number, event: boolean) {
    console.log(event);
    this.isErrorStateOpen[i] = event;
  }
}
