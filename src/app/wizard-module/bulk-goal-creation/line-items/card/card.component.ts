import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'wizard-lineItem-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss']
})
export class CardComponent {
  @Input() data: any;

  constructor() { }

  get exhaustedValue() {
    if (this.data && this.data.hasOwnProperty('goals')) {
      return this.data['goals'].map(el => (el.rate ? el.rate : 0) * (el.quantity ? el.quantity : 0)).reduce((a, b) => a + b, 0);
    }
    return 0;
  }
}
