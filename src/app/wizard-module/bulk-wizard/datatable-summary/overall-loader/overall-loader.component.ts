import { Component, Input, OnChanges, OnInit, SimpleChanges, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'bulk-wizard-overall-loader',
  templateUrl: './overall-loader.component.html',
  styleUrls: ['./overall-loader.component.scss']
})
export class OverallLoaderComponent {
  @Output() public progressBarCompleted = new EventEmitter<boolean>();
  @Input() data: any;
  @Input() isProcessing: boolean;
  loading = false;
  completionPercentage = 0;
  constructor() { }

  ngOnChanges(changes: SimpleChanges){
    if(changes?.isProcessing && changes.isProcessing.currentValue){
      this.loading = true;
    }
  }
  get percentageCompleted() {
    if (Array.isArray(this.data)) {
      this.completionPercentage = this.data.map(el => {
        if ("bulkcreationstatus" in el && el["bulkcreationstatus"] && "text" in el["bulkcreationstatus"]) {
          return eval(el["bulkcreationstatus"]["text"])
        } else { return 0 }
      }).reduce(function (acc, val) { return acc + val; }, 0)
      if (this.completionPercentage) {
        this.completionPercentage = (this.completionPercentage / this.data.length) * 100;
      }
    }
    if (this.completionPercentage === 100) {
      this.loading = false;
      this.progressBarCompleted.emit(true);
    }
    return this.completionPercentage;
  }

  get statusText() {
    return "Progress";
  }

}
