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

  get exhaustedValue() {
    if (this.data && this.data.hasOwnProperty('goals') ) {
      return 0; //this.data['goals'].reduce((a, b) =>  a['value'] + b['value']);
    } else {
      return 0;
    }
  }

}
