import { Component, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { parse } from 'date-fns';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { WizardService } from '../_service/wizard.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-wizard-summary-pane',
  templateUrl: './wizard-summary-pane.component.html',
  styleUrls: ['./wizard-summary-pane.component.scss']
})

export class WizardSummaryPaneComponent {
  @Input() last: boolean;
  @Input() id: number;
  @Input() wizardTitle: string;
  @Input() createAnother: boolean
  @Input() isConfigDisabled: boolean;
  @Input() isDuplicateData: boolean;
  @Output() public lineItemCreated = new EventEmitter<{}>();
  @Output() public formSubmitted = new EventEmitter<boolean>();

  form: FormGroup;

  addButtonToggle: any;
  loadTargeting: boolean;
  disabled: boolean = true;
  lineItemdata: any;
  lineItemDate: string = '-';
  rateCardName: string = '-';
  discount: number = 0;
  lineItemCount: number;
  currencyFormat: string;
  typeName: string;
  formArrayNames: any;
  
  // Mixpanel
  activityStartTime = 0;

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private wizardService: WizardService,
    private fieldCS: FieldControlService,
    private service: ApiService,
    private preference: PrefrencesService,
    private mixpanelService: MixpanelService,
    private utilService: UtilsService
  ) {
    this.form = this.fieldCS.toFormGroup([]);
    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
      }
    });
    this.dataShare.getWizardRightClick().subscribe(result => {
      if (result['currentIndex'] !== result['nextIndex']) {
        this.updateSummaryPane();
      }
    })
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
    this.wizardService.setSubmitted(false);
  }

  ngOnChanges(changes) {
    if (changes && changes.id && changes.id.currentValue && this.isDuplicateData) {
      this.service.getLineItem(changes.id.currentValue, '').subscribe(result => {
        if (result) {
          this.lineItemdata = result;
          if (this.lineItemdata && this.lineItemdata.originalRate && this.lineItemdata.rate) {
            this.discount = ((this.lineItemdata.originalRate - Number(this.lineItemdata.rate)) / (this.lineItemdata.originalRate)) * 100;
            this.setRateCardName();
          }
        }
      })
      this.loadTargetingComponent();
      this.cdr.detectChanges();
    } else if(changes && changes.id && changes.id.currentValue && !this.isDuplicateData){
      this.service.getLineItem(changes.id.currentValue, '').subscribe(result => {
        if (result) {
          this.lineItemdata = result;
          if (this.lineItemdata && this.lineItemdata.originalRate && this.lineItemdata.rate) {
            this.discount = ((this.lineItemdata.originalRate - Number(this.lineItemdata.rate)) / (this.lineItemdata.originalRate)) * 100;
            this.setRateCardName();
            this.setTypeName();
            this.setTimeString();
          }
        }
      })
      this.loadTargetingComponent();
      this.cdr.detectChanges();
    } else if (changes && changes.id && changes.id.currentValue === null) {
      this.lineItemdata = {};
      this.discount = 0;
    }
    if (changes && changes.last && changes.last.currentValue === true) {
      this.disabled = false;
    }
  }

  setTimeString() {
    if (this.lineItemdata['startDate'] && this.lineItemdata['endDate']) {
      let startDate = parse(this.lineItemdata['startDate'], 'yyyy-MM-dd', new Date());
      let startTime = parse(this.lineItemdata['startTime'] ? this.lineItemdata['startTime'] : '00:00:00', 'HH:mm:ss', new Date())
      startDate.setHours(startTime.getHours());
      startDate.setMinutes(startTime.getMinutes());  
  
      let endDate = parse(this.lineItemdata['endDate'], 'yyyy-MM-dd', new Date());
      let endTime = parse(this.lineItemdata['endTime'] ? this.lineItemdata['endTime'] : '00:00:00', 'HH:mm:ss', new Date())
      endDate.setHours(endTime.getHours());
      endDate.setMinutes(endTime.getMinutes());    

      this.lineItemDate = new Date(startDate.getTime()).toISOString() + "," + new Date(endDate.getTime()).toISOString()
    } else {
      this.lineItemDate = this.lineItemdata['lineItemDateRange'];
    }
  }

  setTypeName() {
    this.service.getLineItemOptions().subscribe(result => {
      if (this.lineItemdata && this.lineItemdata['lineItemOption'] && result && result.results) {
        let item = result.results.find(item => item.id === this.lineItemdata['lineItemOption']);
        if(item) {
          this.typeName = item.name;
        }
      }
    })
  }

  setRateCardName() {
    if (this.lineItemdata && this.lineItemdata.rateDetails) {
      this.rateCardName = this.lineItemdata.rateDetails.split('/')[1];
    }
    if (this.lineItemdata && this.lineItemdata['rateCardJourney']) {
      this.rateCardName = this.lineItemdata['rateCardJourney'][0]['name'];
    }
  }

  updateSummaryPane() {
    setTimeout(() => {
      let { rate, quantity, value } = this.lineItemdata;
      this.lineItemdata = JSON.parse(localStorage.getItem('lineItem'));
      this.loadTargetingComponent();
      if (this.lineItemdata['originalRate']) {
        this.setRateCardName();
        this.discount = ((this.lineItemdata.originalRate - Number(this.lineItemdata.rate)) / (this.lineItemdata.originalRate)) * 100;
      } else {
        this.lineItemdata['rate'] = rate;
        this.lineItemdata['quantity'] = quantity;
        this.lineItemdata['value'] = value;
        this.setTypeName();
      }
      this.setTimeString();
    }, 500);
  }

  saveWizardItem(createAnother) {
    let id = this.id;
    this.dataShare.setLoaderState({ loading: true });
    this.disabled = true;
    this.formSubmitted.emit(true);
    if(this.isDuplicateData){
      id = null;
    }
    let formatted_data = this.wizardService.toFormSubmitValue(this.lineItemdata,id);
    this.wizardService.setSubmitted(true);
    let title;
    if (this.wizardTitle.includes('Create')) {
      title = this.wizardTitle.replace('Create ', '').toLowerCase();
    } else if (this.wizardTitle.includes('Edit')) {
      title = this.wizardTitle.replace('Edit ', '').toLowerCase();
    }
    title = title.charAt(0).toUpperCase() + title.slice(1);
    if (!this.id || (this.id && this.isDuplicateData)) {
      this.service.createLineItem(formatted_data).subscribe(result => {
        if (result) {
          let obj = { lineItem: result, id: result.targeting_id, customDisplayData: true, createAnother};
          this.lineItemCreated.emit(obj);
          this.wizardService.edit = false;
          this.mixpanelWidgetEvent(true, 'NA', result.id);
        }
      }, error => {
        this.disabled = false;
        this.formSubmitted.emit(false);
        this.dataShare.setLoaderState({ loading: false });
        this.utilService.clearToast();
        this.utilService.setToast(`${title} could not be created`,'error');
        this.mixpanelWidgetEvent(false, '', '');
      });
    } else {
      this.service.updateLineItem(formatted_data, this.id).subscribe(result => {
        if (result) {
          let obj = { lineItem: result, id: result.targeting_id, customDisplayData: true, createAnother};
          this.lineItemCreated.emit(obj);
          this.wizardService.edit = true;
          this.mixpanelWidgetEvent(true, 'NA', this.id.toString());
        }
      }, error => {
        this.dataShare.setLoaderState({ loading: false });
        this.disabled = false;
        this.formSubmitted.emit(false);
        this.utilService.clearToast();
        this.utilService.setToast( `${title} could not be updated`,'success');
        this.mixpanelWidgetEvent(false, '', this.id.toString());
      });
    }
    this.dataShare.setRateCardJourney({});
  }

  loadTargetingComponent() {
    this.loadTargeting = true;
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(success: boolean, error: string, id: string) {
    let type = this.id ? 'Update' : 'Create';
    let timeTaken = new Date().getTime() - this.activityStartTime;
    this.mixpanelService.wizardEvent('Line Item', type, success, error, id, timeTaken);
  }
}
