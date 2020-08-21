import { Component, Input, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-delivery-cards',
  templateUrl: './delivery-cards.component.html',
  styleUrls: ['./delivery-cards.component.scss']
})
export class DeliveryCardsComponent implements AfterViewInit {

  fullLength: Number;
  midLength: Number;

  @Input() public deliveryData: any;
  @ViewChild('widgetsContent1', { read: ElementRef, static: false }) public widgetsContent1: ElementRef<any>;
  @ViewChild('widgetsContent2', { read: ElementRef, static: false }) public widgetsContent2: ElementRef<any>;
  constructor(private router:Router,
    private dataShare: DataShareService) {
  }
  ngAfterViewInit() {
    //Called after ngAfterContentInit when the component's view has been initialized. Applies to components only.
    //Add 'implements AfterViewInit' to the class.
    if (this.deliveryData) {
      this.fullLength = this.deliveryData.length
      this.midLength = this.deliveryData.length / 2
    }

  }

  getStateBorder(object: any) {
    if (object.state === 'At Risk') {
      return 'solid 1px #ff5252';

    }
    if (object.state === 'On Track') {
      return 'solid 1px #979797';
    }
    if (object.state === 'Over Performing') {
      return 'solid 1px #ffd740';
    }
  }

  scrollRight() {
    this.widgetsContent1.nativeElement.scrollTo({ left: (this.widgetsContent1.nativeElement.scrollLeft + 150), behavior: 'smooth' });
    this.widgetsContent2.nativeElement.scrollTo({ left: (this.widgetsContent2.nativeElement.scrollLeft + 150), behavior: 'smooth' });
  }

  scrollLeft() {
    this.widgetsContent2.nativeElement.scrollTo({ left: (this.widgetsContent2.nativeElement.scrollLeft - 150), behavior: 'smooth' });
    this.widgetsContent1.nativeElement.scrollTo({ left: (this.widgetsContent1.nativeElement.scrollLeft - 150), behavior: 'smooth' });
  }

  navigateGoalDetail(goal){
    event.stopPropagation();
    // this.router.navigate(['core/goalDetail/'+goal.id]);

    this.dataShare.toggleGoalPane({'isOpened': true, 'id': goal.id, 'activeURL': this.router.url});
  }
}