import { Component, Input, OnChanges, OnInit, SimpleChanges, EventEmitter, Output, AfterViewInit } from '@angular/core';

@Component({
  selector: 'wizard-datatable-summary',
  templateUrl: './datatable-summary.component.html',
  styleUrls: ['./datatable-summary.component.scss']
})
export class DatatableSummaryComponent implements OnInit, OnChanges, AfterViewInit {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Input() tableId: any;
  @Input() submit: any;
  data: any = [];
  height = '600px';
  limit = 14;
  tabId = 1;

  constructor() { }

  ngOnInit(): void {
    this.loadData();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (!changes.submit.firstChange) {
      this.valueUpdated.emit(true);
    }
  }

  ngAfterViewInit() {
    if (window.innerHeight) {
      this.height = (window.innerHeight - 370).toString().concat('px');
      this.limit = Math.round((window.innerHeight - 370) / 40);
    }
  }


  loadData() {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    if (data && data.hasOwnProperty("steps") && data["steps"].includes(this.tabId)) {
      data[this.tabId].forEach(element => {
        if (element.hasOwnProperty('goals') && element['goals']) {
          if (element['goals'].hasOwnProperty('dfp')) {
            element['goals']['dfp'].forEach(dfp => {
              this.data.push(dfp);
            });
          }
        }
      });
    }
  }

}
