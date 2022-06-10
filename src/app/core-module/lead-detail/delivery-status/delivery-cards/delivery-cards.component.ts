import { Component, Input, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'app-delivery-cards',
  templateUrl: './delivery-cards.component.html',
  styleUrls: ['./delivery-cards.component.scss']
})
export class DeliveryCardsComponent implements AfterViewInit {

  fullLength: number = 0;
  midLength: number = 0;

  @Input() public context: string;
  @Input() public deliveryData: any;
  @Input() public goalPushComponent;

  @ViewChild('widgetsContent1', { read: ElementRef }) public widgetsContent1: ElementRef<any>;
  @ViewChild('widgetsContent2', { read: ElementRef }) public widgetsContent2: ElementRef<any>;
  rightScrollEnds = true;
  leftScrollEnds = true;
  topData = [];
  bottomData = [];
  hasNotificationPermissions: boolean = false;
  constructor(private router: Router,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef,
    private errorsHandling: ErrorHandlingService) {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.deliveryData && changes.deliveryData.currentValue !== undefined) {
      this.deliveryData = changes.deliveryData.currentValue;
      this.ngAfterViewInit();
    }
  }

  ngAfterViewInit() {

    Notification.requestPermission().then(permission => {
      if (permission === 'denied' || permission === 'default') {
        this.hasNotificationPermissions = false;
      } else {
        this.hasNotificationPermissions = true;
      }
    })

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
    if (object.state === 'at_risk') {
      return 'solid 1px #ff5252';
    }

    if (object.state === 'on_track') {
      return 'solid 1px #1f2232';
    }

    if (object.state === 'over_performing') {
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

  navigateGoalDetail(event, goal) {
    event.stopPropagation();
    if (this.context === 'campaign') {
      this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'id': goal.id, 'paneType': DatatableConfig.GOALS });
    } else if (this.context === 'proposal') {
      this.router.navigate(['core/proposalLineItemDetail/' + goal.id]);
    }
  }

  openErrorState() {
    this.errorsHandling.open();
  }
}
