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
  summaryData: any;
  tab = 0;
  activeTabIndex = 0;
  errors: number = 0;
  ngOnChanges (changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue) {
      this.data = changes.data.currentValue;
      if(this.data?.targetingJSON?.errors){
        this.activeTabIndex = 1;
      }
      this.setTargetSummaryData(this.activeTabIndex);
    }
  }

  setTargetSummaryData(tab) {
    let targetData = { ...this.data['targetingJSON'] };
    if (tab == 0) {
      delete targetData['errors'];
      this.summaryData = targetData;
    } else {
      this.summaryData = {};
      this.summaryData['errors'] = targetData['errors'];
      this.errors = Object.keys(targetData['errors']).length;
    }
    this.activeTabIndex = tab
  }
  
  get metaHeight() {
    if (this.metaElement &&  this.metaElement.nativeElement) {
      return this.metaElement.nativeElement.offsetHeight + 100;
    } else {
      return 0;
    }
  }
}
