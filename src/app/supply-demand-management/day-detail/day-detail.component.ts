import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-day-detail',
  templateUrl: './day-detail.component.html',
  styleUrls: ['./day-detail.component.scss']
})
export class DayDetailComponent implements OnChanges {
  @Input() externalData;

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.externalData) {
      console.log(this.externalData)
    }
  }
}
