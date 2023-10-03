import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { UtilsService } from 'src/app/_services/utils.service';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-goal-delivery-status',
  templateUrl: './goal-delivery-status.component.html',
  styleUrls: ['./goal-delivery-status.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class GoalDeliveryStatusComponent implements OnInit {
  @Output() public expandEvent = new EventEmitter<Boolean>();
  deliveryData: any;
  stateData: any[] = [];
  originalOrder = (): number => {return 0;}
  expandDeliveryStatus = false;
  width = "60%";
  loaded = false;

  constructor(private service: ApiService, private router: Router, 
    public utils: UtilsService) { }

  ngOnInit() {
    const goalId = this.router.url.split('goalDetail/')[1];
    const params = {'fields': 'id,name,booked_revenue,delivered_revenue,icons'}
    lastValueFrom(this.service.getBaseURL('core/goal/' + goalId.toString() + '/?' + this.service.toQueryParams(params))).then((result: any) => {
      this.deliveryData = result;
      this.deliveryData['progress'] = 0;
      if (this.deliveryData['deliveredRevenue']) {
        this.deliveryData['progress'] = (this.deliveryData['booked_revenue']/this.deliveryData['delivered_revenue']) * 100;
      }
      this.stateData.push(this.deliveryData?.icons?.object_state);
      this.loaded = true;
    })
  }

  expandView() {
    this.expandDeliveryStatus = !this.expandDeliveryStatus;
    this.expandEvent.emit(this.expandDeliveryStatus);
  }
}
