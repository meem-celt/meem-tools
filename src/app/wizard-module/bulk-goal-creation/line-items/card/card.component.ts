import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'wizard-lineItem-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss']
})
export class CardComponent implements OnInit {
  @Input() data: any;

  constructor() { }

  ngOnInit(): void {
  }

  sum(a, b) {
    let a_rate = 0, a_quantity = 0, b_rate = 0, b_quantity = 0;
    if (a) {
      a_rate = a['rate'] ? a['rate'] : 0;
      a_quantity = a['quantity'] ? a['quantity'] : 0;
    }
    if (b) {
      b_rate = b['rate'] ? b['rate'] : 0;
      b_quantity = b['quantity'] ? b['quantity'] : 0;
    }
    return a_rate * a_quantity  + b_rate * b_quantity;
  }

  get exhaustedValue() {
    if (this.data && this.data.hasOwnProperty('goals') ) {
      if (this.data['goals'].length >= 2) {
        return this.data['goals'].reduce((a, b) =>  this.sum(a, b));
      } else if (this.data['goals'].length === 1) {
        if (this.data['goals'][0].hasOwnProperty('rate') && this.data['goals'][0].hasOwnProperty('quantity')) {
          return this.data['goals'][0]['rate'] * this.data['goals'][0]['quantity'];
        }
      }
    }
    return 0;
  }

}
