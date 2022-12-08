import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-goal-delivery-status',
  templateUrl: './goal-delivery-status.component.html',
  styleUrls: ['./goal-delivery-status.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class GoalDeliveryStatusComponent implements OnInit {
  @Output() public expandEvent = new EventEmitter<Boolean>();
  deliveryData = {};
  stateData = { "on_track": '#979797', "over_performing": '#ffd740', "at_risk": '#ff5252' };
  originalOrder = (): number => {return 0;}
  expandDeliveryStatus = false;
  width = "60%";
  loaded = false;
  
  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService, private router: Router, private mixpanelService: MixpanelService, 
    public utils: UtilsService, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.startTime = new Date().getTime();
    const goalId = this.router.url.split('goalDetail/')[1];
    this.service.getGoalStateDataById(goalId)
      .subscribe((result: any) => {
        this.loaded = true;
        this.deliveryData['name'] = result.name;
        this.deliveryData['progress'] = result.progress;
        this.deliveryData['bookedRevenue'] = result.bookedRevenue;
        this.deliveryData['deliveredRevenue'] = result.deliveredRevenue;
        if (result.state.includes("at_risk")) {
          this.deliveryData['at_risk'] = "#ff5252";
        }
        else if (result.state.includes("over_performing")) {
          this.deliveryData['over_performing'] = "#ff5252";
        }
        else if (result.state.includes("on_track")) {
          this.deliveryData['on_track'] = "#979797";
        }
        this.endTime = new Date().getTime();
        this.mixpanelWidgetEvent();
      });
  }

  getStateBorder() {
    if (Object.keys(this.deliveryData).includes('at_risk')) {
      return '1px solid #ff5252';
    }  else if (Object.keys(this.deliveryData).includes('on_track')) {
      return '1px solid #1f2232'
    } else if (Object.keys(this.deliveryData).includes('over_performing')) {
      return '1px solid #ffd740'
    }
  }

  expandView() {
    this.startTime = new Date().getTime();
    this.expandDeliveryStatus = !this.expandDeliveryStatus;
    this.expandEvent.emit(this.expandDeliveryStatus);
    this.endTime = new Date().getTime();
    this.mixpanelWidgetEvent();
  }

  getPercentage(bookedRevenue, deliveredRevenue) {
    return Math.round((bookedRevenue / deliveredRevenue) * 100).toString().concat("%");
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Goal Delivery Status', this.expandDeliveryStatus, this.startTime, this.endTime);
    this.cdr.detectChanges();
  }
}
