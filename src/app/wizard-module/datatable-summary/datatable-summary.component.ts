import { Component, Input, OnChanges, OnInit, SimpleChanges, EventEmitter, Output, AfterViewInit } from '@angular/core';

@Component({
  selector: 'wizard-datatable-summary',
  templateUrl: './datatable-summary.component.html',
  styleUrls: ['./datatable-summary.component.scss']
})
export class DatatableSummaryComponent implements OnInit, OnChanges, AfterViewInit {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Output() public isValid = new EventEmitter<boolean>();

  @Input() pageName: any;
  @Input() submit: any;
  @Input() summaryKeys: [];
  data: any = [];
  height = '600px';
  limit = 14;
  activeGoalData: any;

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
    this.isValid.emit(true);
    setTimeout(() => {
      if (window.innerHeight) {
        this.height = (window.innerHeight - 400).toString().concat('px');
        this.limit = Math.round((window.innerHeight - 400) / 40);
      }
    }, 500);
  }

  loadData() {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    if (data && data.hasOwnProperty('lineItems')) {
      data['lineItems'].forEach(lineItems => {
        if (lineItems && lineItems.hasOwnProperty('goals')) {
          this.data.push(...lineItems['goals']);
        }
      });
    }
  }
}
