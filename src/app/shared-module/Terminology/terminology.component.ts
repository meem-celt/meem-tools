import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'terminology',
  templateUrl: './terminology.component.html',
  styleUrls: ['./terminology.component.scss']
})
export class TerminologyComponent implements OnChanges {
  @Input() data: any = {};

  left: number;
  top: number;
  showTerminologyDetails: boolean = false;
  searchValue: string = '';
  heading: string = "Understanding Terminology";
  isAccordionOpen = [];
  accordionArray: any;
  accordionArrayBackup: any;

  constructor() { }

  ngOnChanges(change: SimpleChanges) {
    if(change.data.currentValue) {
      this.heading = change.data.currentValue['heading'] || "Understanding Terminology";
      this.accordionArray = change.data.currentValue['accordions'];
      this.accordionArrayBackup = [...this.accordionArray];
    }
  }

  onTerminologyIconClick(event) {
    this.left = event.x - 382;
    this.top = event?.y + 15;
    this.showTerminologyDetails = !this.showTerminologyDetails
  }
  
  toggleChevron(isOpen: boolean, i: number) {
    this.isAccordionOpen[i] = isOpen;
  }

  onSearch() {
    this.accordionArray = [];
    this.isAccordionOpen.fill(false);
    for(let term of this.accordionArrayBackup) {
      if(term?.['heading']?.toLowerCase().includes(this.searchValue?.toLowerCase()) 
          || term?.['description']?.toLowerCase().includes(this.searchValue?.toLowerCase())) {
        this.accordionArray.push(term);
      } 
    }
  }
}
