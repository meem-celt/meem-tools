import { Component, Input } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Component({
  selector: 'app-wizard-summary-pane',
  templateUrl: './wizard-summary-pane.component.html',
  styleUrls: ['./wizard-summary-pane.component.scss']
})

export class WizardSummaryPaneComponent {
  @Input() id: number;
  addButtonToggle: any;
  loadTargeting: boolean;
  lineItemdata: any;
  lineItemCount: number;
  currencyFormat: string;
  

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private service: ApiService,
    private preference: PrefrencesService
  ) {
    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
      }
    });
    this.dataShare.getWizardRightClick().subscribe(clicked => {
      console.log(clicked, 'a');
      if (clicked) {
        this.updateSummaryPane();
      }
    })
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
    
  }

  updateSummaryPane() {
    setTimeout(() => {
      this.lineItemdata = JSON.parse(localStorage.getItem('lineItem'));
    }, 500);
  }


  loadTargetingComponent(){
    this.loadTargeting = true;
  }

}
