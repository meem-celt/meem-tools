import { Component, ElementRef, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';

@Component({
  selector: 'wizard-summary',
  templateUrl: './summary.component.html'
})
export class SummaryComponent implements OnChanges {
  @ViewChild('metaElement') metaElement: ElementRef;
  @Input() data: any;
  @Input() componentName: string;
  name = "Goal";
  targetingCount = 0;
  metaData = [];

  ngOnChanges (changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue) {
      this.data = changes.data.currentValue;
      this.targetingCount = 0;
    }
  }

  get metaHeight() {
    if (this.metaElement &&  this.metaElement.nativeElement) {
      return this.metaElement.nativeElement.offsetHeight + 100;
    } else {
      return 0;
    }
  }
}
