import { Component, Input } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { VoiroUtility } from 'src/app/_utility/voiro.utility';

@Component({
  selector: 'wizard-lineItem-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss']
})
export class CardComponent {
  @Input() data: any;
  revenueType = [];
  exhaustedValue = 0

  constructor(private api: ApiService) {
    this.api.getDealType().subscribe(result => {
      if("results" in result){
        this.revenueType = result["results"];
        if (this.data && this.data.hasOwnProperty('goals')) {
          this.exhaustedValue = this.data['goals'].map(el => VoiroUtility.rateCalcForGoal(el, this.revenueType)).reduce((a, b) => a + b, 0);
        }
        else{
          this.exhaustedValue = 0;
        }
      }
    })
  }
  
}
