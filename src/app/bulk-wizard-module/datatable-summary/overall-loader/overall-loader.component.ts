import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';

@Component({
  selector: 'bulk-wizard-overall-loader',
  templateUrl: './overall-loader.component.html',
  styleUrls: ['./overall-loader.component.scss']
})
export class OverallLoaderComponent implements OnChanges {
  @Input() data: any;

  constructor() { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue) {
      console.log(changes.data.currentValue);
    }
  }

  get percentageCompleted() {
    return 0;
  }

  get statusText() {
    return "Updating";
  }

}
