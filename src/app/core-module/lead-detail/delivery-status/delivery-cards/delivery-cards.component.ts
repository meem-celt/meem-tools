import { Component, Input, ViewChild, ElementRef, AfterViewInit } from '@angular/core';

@Component({
  selector: 'app-delivery-cards',
  templateUrl: './delivery-cards.component.html',
  styleUrls: ['./delivery-cards.component.scss']
})
export class DeliveryCardsComponent implements AfterViewInit {

  fullLength: Number;
  midLength: Number;

  @Input() public deliveryData: any;
  @ViewChild('widgetsContent1', { read: ElementRef, static: true }) public widgetsContent1: ElementRef<any>;
  @ViewChild('widgetsContent2', { read: ElementRef, static: true }) public widgetsContent2: ElementRef<any>;
  constructor() {
  }
  ngAfterViewInit() {
    //Called after ngAfterContentInit when the component's view has been initialized. Applies to components only.
    //Add 'implements AfterViewInit' to the class.
    if (this.deliveryData) {
      this.fullLength = this.deliveryData.length
      this.midLength = this.deliveryData.length / 2
      console.log
    }

  }

  getStateBorder(object: any) {
    console.log(object.state)
    if (object.state === 'At Risk') {
      return 'solid 1px #ff5252';

    }
    if (object.state === 'On Track') {
      return 'solid 1px #ffd740';
    }
    if (object.state === 'Over Performing') {
      return 'solid 1px  #1f2232';
    }
  }

  scrollRight() {
    this.widgetsContent1.nativeElement.scrollTo({ left: (this.widgetsContent1.nativeElement.scrollLeft + 150), behavior: 'smooth' });
    this.widgetsContent2.nativeElement.scrollTo({ left: (this.widgetsContent2.nativeElement.scrollLeft + 150), behavior: 'smooth' });
    console.log("ABCD")
  }

  scrollLeft() {
    this.widgetsContent1.nativeElement.scrollTo({ left: (this.widgetsContent1.nativeElement.scrollLeft - 150), behavior: 'smooth' });
    this.widgetsContent2.nativeElement.scrollTo({ left: (this.widgetsContent2.nativeElement.scrollLeft - 150), behavior: 'smooth' });
  }
}
