import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { WizardService } from '../_service/wizard.service';

@Component({
  selector: 'app-wizard-summary-pane',
  templateUrl: './wizard-summary-pane.component.html',
  styleUrls: ['./wizard-summary-pane.component.scss']
})

export class WizardSummaryPaneComponent {
  @Input() last: boolean;
  @Input() id: number;

  form: FormGroup;

  addButtonToggle: any;
  loadTargeting: boolean;
  lineItemdata: any;
  discount: number;
  lineItemCount: number;
  currencyFormat: string;
  

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private wizardService: WizardService,
    private fieldCS: FieldControlService,
    private service: ApiService,
    private preference: PrefrencesService
  ) {    
    this.form = this.fieldCS.toFormGroup([]);
    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
      }
    });
    this.dataShare.getWizardRightClick().subscribe(clicked => {
      if (clicked) {
        this.updateSummaryPane();
      }
    })
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
    
  }

  ngOnChanges(changes) {
    console.log(changes, changes.last);
  }

  updateSummaryPane() {
    setTimeout(() => {
      this.lineItemdata = JSON.parse(localStorage.getItem('lineItem'));

      this.discount = ((this.lineItemdata.actualRate - this.lineItemdata.negotiatedRate) / (this.lineItemdata.actualRate)) * 100;
    }, 500);
  }

  saveWizardItem() {
    let temp = this.wizardService.toFormSubmitValue(this.lineItemdata);
    console.log(temp, 'aaa');
  }


  loadTargetingComponent(){
    this.loadTargeting = true;
  }

}
