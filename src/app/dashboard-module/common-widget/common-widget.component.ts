import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';

@Component({
  selector: 'app-common-widget',
  templateUrl: './common-widget.component.html',
  styleUrls: ['./common-widget.component.scss']
})
export class CommonWidgetComponent implements OnInit {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Input() cardData: any;
  initialLoad = false;
  resultArrived = false;
  resultEmpty = false;
  height = 196;

  constructor() { }

  ngOnInit(): void {
    if (this.cardData.chart_type_name.toString() == 'custom') {
      this.initialLoad = true;
    }
    if (['custom', 'table'].includes(this.cardData.chart_type_name.toString())) {
      this.resultArrived = true;
    }
    this.height = ((this.cardData.height / 2) * 196) + (((this.cardData.height / 2) - 1) * 20);
  }
}
