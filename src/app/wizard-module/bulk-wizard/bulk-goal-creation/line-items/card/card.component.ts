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
    let validStatus = true;
    if (this.data && this.data.hasOwnProperty('goals') && this.revenueTypes) {
      let allGoals = [].concat.apply([], this.data.goals);
      let status = [...new Set(allGoals.map(el => el.formValidationStatus))];
      if (Array.isArray(status)) {
        status.forEach(state => { Array.isArray(state) && state.includes(false) ? validStatus = false : true });
      } else {
        validStatus = status ? true : false;
      }
    }
    return validStatus;
  }
}
