import { Component, Input } from '@angular/core';
import { VoiroUtility } from 'src/app/_utility/voiro.utility';

@Component({
  selector: 'wizard-lineItem-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss']
})
export class CardComponent {
  @Input() data: any;
  @Input() revenueTypes = [];

  constructor() { }
  
  get exhaustedValue() {
    if (this.data && this.data.hasOwnProperty('goals') && this.revenueTypes) {
      return this.data['goals'].map(el => VoiroUtility.rateCalcForGoal(el, this.revenueTypes)).reduce((a, b) => a + b, 0);
    }
    return 0;
  }

  get checkAllStatus() {
    if (this.data && this.data.hasOwnProperty('goals') && this.revenueTypes) {
      let allGoals = [].concat.apply([], this.data.goals);
      let status = [...new Set(allGoals.map(el => el.formValidationStatus))];
      if ((status.length === 1 && status[0].toString().toLowerCase() === 'completed') || allGoals.length === 0) {
        return true;
      } 
    }
    return false;
  }
}
