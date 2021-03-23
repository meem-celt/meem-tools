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
    return 0;
    // if (data && this.data.hasOwnProperty('goals') )
  }

}
