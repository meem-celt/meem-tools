import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';
import { __core_private_testing_placeholder__ } from '@angular/core/testing';
import { KeyValue } from '@angular/common';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-goal-delivery-status',
  templateUrl: './goal-delivery-status.component.html',
  styleUrls: ['./goal-delivery-status.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class GoalDeliveryStatusComponent implements OnInit {

  constructor(private service: ApiService, private router: Router) { }
  @Output() public expandEvent = new EventEmitter<Boolean>();
  deliveryData = {};
  stateData = { "On Track": '#979797', "Over Performing": '#ffd740', "At Risk": '#ff5252' };
  originalOrder = (): number => {return 0;}
  expandDeliveryStatus: Boolean;
  width = "60%";
  loaded = false;
  ngOnInit() {
    const goalId = this.router.url.split('goalDetail/')[1];
    this.service.getGoalStateDataById(goalId)
      .subscribe((result: any) => {
        this.loaded = true;
        this.deliveryData['name'] = result.name;
        this.deliveryData['progress'] = result.progress;
        this.deliveryData['bookedRevenue'] = result.bookedRevenue;
        this.deliveryData['deliveredRevenue'] = result.deliveredRevenue;
        if (result.state.includes("At Risk")) {
          this.deliveryData['At Risk'] = "#ff5252";
        }
        else if (result.state.includes("Over Performing")) {
          this.deliveryData['Over Performing'] = "#ff5252";
        }
        else if (result.state.includes("On Track")) {
          this.deliveryData['On Track'] = "#979797";
        }
      });
  }

  getStateBorder() {
    if (Object.keys(this.deliveryData).includes('At Risk')) {
      return '1px solid #ff5252';
    }  else if (Object.keys(this.deliveryData).includes('On Track')) {
      return '1px solid #1f2232'
    } else if (Object.keys(this.deliveryData).includes('Over Performing')) {
      return '1px solid #ffd740'
    }
  }

  expandView() {
    this.expandDeliveryStatus = !this.expandDeliveryStatus;
    this.expandEvent.emit(this.expandDeliveryStatus);
  }

  getPercentage(bookedRevenue, deliveredRevenue) {
    return Math.round((bookedRevenue / deliveredRevenue) * 100).toString().concat("%");
  }

}
