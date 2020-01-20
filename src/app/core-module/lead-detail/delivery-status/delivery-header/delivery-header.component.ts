import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-delivery-header',
  templateUrl: './delivery-header.component.html',
  styleUrls: ['./delivery-header.component.scss']
})
export class DeliveryHeaderComponent implements OnInit {

  @Input() stateData: any;

  constructor() { }

  ngOnInit() {
  }

}
