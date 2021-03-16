import { AfterViewInit, Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'wizard-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss']
})
export class SummaryComponent implements AfterViewInit, OnChanges {
  @Input() data: any;
  @Input() keys: [];
  name = "Goal";
  currency = "";
  number = "";
  metaData: any[];
  metaCountDisplay = 6;


  constructor() { }

  ngAfterViewInit() { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue) {
      this.data = changes.data.currentValue;
      this.processKey();
    }
  }

  processKey() {
    this.metaData = [];
    this.keys.forEach((key: any) => {
      let data = [];
      key['keys'].forEach(element => {
        if (this.data && this.data.hasOwnProperty(element)) {
          data.push(this.data[element]);
        }
      });
      let value: string;
      if (key.hasOwnProperty('separator')) {
        value = data.join(" " + key['separator'] + " ");
      } else {
        value = data.join("  ");
      }
      const t = {
        'name': key['name'],
        'value': value
      };
      this.metaData.push(t);
    });
  }
}
