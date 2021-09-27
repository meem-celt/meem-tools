import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-ad-delivery-status',
  templateUrl: './ad-delivery-status.component.html',
  styleUrls: ['./ad-delivery-status.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class AdDeliveryStatusComponent implements OnInit {

  constructor() {}

  @Output() public expandEvent = new EventEmitter<Boolean>();

  deliveryData = {};
  expandDeliveryStatus: Boolean;
  width = "60%";
  loaded = false;

  ngOnInit() {
    this.loaded = true;
  }

  expandView() {
    this.expandDeliveryStatus = !this.expandDeliveryStatus;
    this.expandEvent.emit(this.expandDeliveryStatus);
  }
}
