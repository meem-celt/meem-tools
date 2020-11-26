import { Component, Input, Output, EventEmitter } from '@angular/core';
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

  @Output() public lineItemCreated = new EventEmitter<{}>();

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
    this.wizardService.setSubmitted(false);
  }

  ngOnChanges(changes) {
    if (changes && changes.id && changes.id.currentValue) {
      this.loadTargetingComponent();
    }
  }

  updateSummaryPane() {
    setTimeout(() => {
      this.lineItemdata = JSON.parse(localStorage.getItem('lineItem'));

      this.discount = ((this.lineItemdata.originalRate - this.lineItemdata.rate) / (this.lineItemdata.originalRate)) * 100;
    }, 500);
  }

  saveWizardItem() {
    let formatted_data = this.wizardService.toFormSubmitValue(this.lineItemdata);
    this.wizardService.setSubmitted(true);

    if (!this.id) {
      this.service.createLineItem(formatted_data).subscribe(result => {
        if (result) {
          let obj = { lineItem: result, id: result.targeting_id}
          this.lineItemCreated.emit(obj);
        }
      })
    } else {
      this.service.updateLineItem(formatted_data, this.id).subscribe(result => {
        if (result) {
          let obj = { lineItem: result, id: result.targeting_id}
          this.lineItemCreated.emit(obj);
        }
      })
    }
  }


  loadTargetingComponent(){
    this.loadTargeting = true;
  }

}
