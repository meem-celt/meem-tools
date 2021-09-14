import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';

@Component({
  selector: 'bulk-wizard-overall-loader',
  templateUrl: './overall-loader.component.html',
  styleUrls: ['./overall-loader.component.scss']
})
export class OverallLoaderComponent implements OnChanges {
  @Input() data: any;
  completionPercentage=0;
  constructor() { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue) {
      console.log(changes.data.currentValue);
    }
  }

  get percentageCompleted() {
  if(Array.isArray(this.data)){
    this.completionPercentage = this.data.map(el => {
      if ("bulkcreationstatus" in el && el["bulkcreationstatus"] && "text" in el["bulkcreationstatus"]) {
        return eval(el["bulkcreationstatus"]["text"])
      } else { return 0 }
    }).reduce(function (acc, val) { return acc + val; }, 0)
    if (this.completionPercentage) {
      this.completionPercentage = (this.completionPercentage / this.data.length) * 100;
    }
  }
    return this.completionPercentage;
  }

  get statusText() {
    return "Updating Goals";
  }

}
