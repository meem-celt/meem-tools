import { Component, Input, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ErrorHandlingService } from 'src/app/errors-handler/errors-handler/service/error-handling.service';

@Component({
  selector: 'app-delivery-cards',
  templateUrl: './delivery-cards.component.html',
  styleUrls: ['./delivery-cards.component.scss']
})
export class DeliveryCardsComponent implements AfterViewInit {

  fullLength: number = 0;
  midLength: number = 0;

  @Input() public deliveryData: any;
  @Input() public goalPushComponent;

  @ViewChild('widgetsContent1', { read: ElementRef }) public widgetsContent1: ElementRef<any>;
  @ViewChild('widgetsContent2', { read: ElementRef }) public widgetsContent2: ElementRef<any>;
  rightScrollEnds = true;
  leftScrollEnds = true;
  hasNotificationPermissions: boolean = false;
  topData = [];
  bottomData = [];
  constructor(private router:Router,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef,
    private errorsHandling : ErrorHandlingService) {
  }
  ngAfterViewInit() {
		// Check if notifications permission has been granted or not
    // this.dataShare.getNotificationPermission().subscribe(result => {
		// 	if (result) {
		// 		this.hasNotificationPermissions = true;
		// 	}
		// })

    if (this.deliveryData) {
      this.fullLength = this.deliveryData.length;
      this.midLength = Math.round(this.deliveryData.length / 2);
      if (this.fullLength > 8) {
        this.rightScrollEnds = false;
      } 
    }
    const data = Object.assign([], this.deliveryData);
    this.topData = Object.assign([], data.slice(0, this.midLength));
    this.bottomData = Object.assign([], data.slice(this.midLength, this.fullLength));
    this.cdr.detectChanges();
  }

  getStateBorder(object: any) {
    if (object.state === 'At Risk') {
      return 'solid 1px #ff5252';
    }

    if (object.state === 'On Track') {
      return 'solid 1px #1f2232';
    }

    if (object.state === 'Over Performing') {
      return 'solid 1px #ffd740';
    }
  }

  scrollRight() {
    this.widgetsContent1.nativeElement.scrollTo({ left: (this.widgetsContent1.nativeElement.scrollLeft + 150), behavior: 'smooth' });
    this.widgetsContent2.nativeElement.scrollTo({ left: (this.widgetsContent2.nativeElement.scrollLeft + 150), behavior: 'smooth' });
    if (this.widgetsContent1.nativeElement.offsetWidth + this.widgetsContent1.nativeElement.scrollLeft >= this.widgetsContent1.nativeElement.scrollWidth) {
      this.rightScrollEnds = true;
    } else {
      this.leftScrollEnds = false;
    }
  }

  scrollLeft() {
    this.widgetsContent2.nativeElement.scrollTo({ left: (this.widgetsContent2.nativeElement.scrollLeft - 150), behavior: 'smooth' });
    this.widgetsContent1.nativeElement.scrollTo({ left: (this.widgetsContent1.nativeElement.scrollLeft - 150), behavior: 'smooth' });
    if (this.widgetsContent1.nativeElement.scrollLeft === 0) {
      this.leftScrollEnds = true;
    } else {
      this.rightScrollEnds = false;
    }
  }

  navigateGoalDetail(event, goal){
    event.stopPropagation();
    // this.router.navigate(['core/goalDetail/'+goal.id]);

    this.dataShare.toggleGoalPane({'isOpened': true, 'id': goal.id, 'activeURL': this.router.url});
  }

  openErrorState() {
    this.errorsHandling.open();
  }
}