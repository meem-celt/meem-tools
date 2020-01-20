import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-delivery-revenue',
  templateUrl: './delivery-revenue.component.html',
  styleUrls: ['./delivery-revenue.component.scss']
})
export class DeliveryRevenueComponent implements OnInit {

  @Input() bookedRevenue: any;
  @Input() deliveredRevenue: any;
  constructor() { }

  ngOnInit() {
  }

}
