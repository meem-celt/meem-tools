import { Component, OnInit, Input, AfterViewInit, OnChanges, SimpleChange, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-multi-step-progressbar',
  templateUrl: './multi-step-progressbar.component.html',
  styleUrls: ['./multi-step-progressbar.component.scss']
})
export class MultiStepProgressbarComponent {

  @Input() cellColumn: any;
  @Input() cellValue: any;
  
  constructor() { }

  get progressBarPercentage() {
    if (this.cellValue && this.cellValue.hasOwnProperty('text')) {
      return eval(this.cellValue.text) * 100;
    } else {
      return 0;
    }
  }
}
