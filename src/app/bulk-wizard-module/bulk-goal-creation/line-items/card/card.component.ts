import { Component, Input } from '@angular/core';
import { VoiroUtility } from 'src/app/_utility/voiro.utility';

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
      return this.data['goals'].map(el => VoiroUtility.rateCalcForGoal(el)).reduce((a, b) => a + b, 0);
    }
    return 0;
  }
}
