import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { parse } from 'date-fns';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { WizardService } from '../_service/wizard.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Utility } from 'src/app/_helper/utils';
import { DateRangeTimePipe } from '../../_pipes/dateRangeTimePipe/dateRangeTime.pipe';

@Component({
  selector: 'app-wizard-summary-pane',
  templateUrl: './wizard-summary-pane.component.html',
  styleUrls: ['./wizard-summary-pane.component.scss']
})

export class WizardSummaryPaneComponent implements OnInit, OnChanges {
  @Output() formSubmitted = new EventEmitter<boolean>();
  @Output() close = new EventEmitter<{}>();
  @Input() last: boolean;
  @Input() id: number;
  @Input() wizardTitle: string;
  @Input() createAnother: boolean
  @Input() isConfigDisabled: boolean;
  @Input() isDuplicateData: boolean;
  @Input() pageName: string;
  @Input() tabConfig: any;
  @Input() update: number;
  loadTargeting = true;
  disabled: boolean = true;
  currencyFormat: string;
  lineItemOptions: any;
  summaryName: string;
  metaData = [];
  lineItemCount = 0;
  targetingData: any;
  
  // Mixpanel
  activityStartTime = 0;

  constructor(
    private dateRangeTimePipe: DateRangeTimePipe,
    private dataShare: DataShareService,
    private router: Router,
    private wizardService: WizardService,
    private service: ApiService,
    private preference: PrefrencesService,
    private mixpanelService: MixpanelService,
    private utilService: UtilsService
  ) {
    this.wizardService.setSubmitted(false);
  }

  ngOnInit(): void {
    this.service.getLineItemOptions().subscribe(result => {
      if (result && result.results) {
        this.lineItemOptions = result.results;
        this.setSummaryData();
      }
    });
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency')[0]['value'];
      this.setSummaryData();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes && changes.last && changes.last.currentValue === true) {
      this.disabled = false;
    }
    if (changes && changes.update) {
      this.setSummaryData();
    }
  }

  saveWizardItem(createAnother) {
    this.formSubmitted.emit(true);
    this.dataShare.setLoaderState({ loading: true });
    this.disabled = true;

    setTimeout(() => {
      let formatted_data = this.wizardService.toFormSubmitValue(this.id && !this.isDuplicateData);
      this.wizardService.setSubmitted(true);
      this.submit(formatted_data, createAnother);
    }, 500);
  }

  submit(formatted_data, createAnother) {
    if (!this.id || (this.id && this.isDuplicateData)) {
      this.service.createLineItem(formatted_data).subscribe(result => {
        if (result) {
          this.updateTargeting(result.id, result.targeting_id, createAnother, 'NA');
        }
      }, error => {
        this.updateTargeting('', '', createAnother, error.toString());
      });
    } else {
      this.service.updateLineItem(formatted_data, this.id).subscribe(result => {
        if (result) {
          this.updateTargeting(this.id.toString(), result.targeting_id, createAnother, 'NA');
        }
      }, error => {
        this.updateTargeting(this.id.toString(), '', createAnother, error.toString());
      });
    }
    this.dataShare.setRateCardJourney({});
  }

  async updateTargeting(id: string, targeting_id: string, createAnother: boolean, error: string) {
    let title: string;
    if (this.wizardTitle.includes('Create')) {
      title = this.wizardTitle.replace('Create ', '').toLowerCase();
    } else if (this.wizardTitle.includes('Edit')) {
      title = this.wizardTitle.replace('Edit ', '').toLowerCase();
    } else {
      title = this.wizardTitle.replace('Duplicate ', '').toLowerCase();
    }
    title = title.charAt(0).toUpperCase() + title.slice(1);
    this.mixpanelWidgetEvent(title, targeting_id ? true : false, error, id);
    let successMessage = `${title} created successfully`;
    let errorMessage = `${title} could not be created`;

    if (this.isDuplicateData) {
      successMessage = `${title} duplicated successfully`;
      errorMessage = `${title} could not be duplicated`;
    } else if (this.id) {
      successMessage = `${title} updated successfully`;
      errorMessage = `${title} could not be updated`;
    }

    if (targeting_id) {
      let data = JSON.parse(sessionStorage.getItem('wizardProcessed'));

      if (data['targetingJSON']) {
        await this.service.patchLineItem(targeting_id, data['targetingJSON']).toPromise();
        this.utilService.setToast(successMessage, 'success');
        this.dataShare.setLoaderState({ loading: false });
        this.close.emit(true);

        if (createAnother) {
          this.dataShare.toggleWizardState({ 'open': true, 'id': null, 'type': this.pageName, 'title': this.wizardTitle, 'createAnother': true, 'customDisplayData': false });
        } else {
          let activeUrl: string, urlId: string;
          [activeUrl, urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);

          if (!this.tabConfig.redirectionURL || (this.tabConfig.metaData && this.tabConfig.metaData.nonRedirectionRoutes 
            && this.tabConfig.metaData.nonRedirectionRoutes.includes(activeUrl)) || (this.id && !this.isDuplicateData)) {
            this.dataShare.setReloadtargeting(true);
            this.dataShare.toggleReloadDatatable(true);
            this.dataShare.toggleReloadTabCount(true);
            this.dataShare.setPageReload(true);
          } else if (this.tabConfig.redirectionURL) {
            this.router.navigateByUrl(this.tabConfig.redirectionURL + id);
          }
        }
      }
    } else {
      this.utilService.setToast(errorMessage, 'error');
      this.dataShare.setLoaderState({ loading: false });
      this.close.emit(true);
    }
  }

  setTargetingData() {
    let data = JSON.parse(sessionStorage.getItem('wizard'));
    if (data && data['targetingJSON']) {
      this.targetingData = data['targetingJSON'];
    }
  }

  setSummaryName() {
    let data = JSON.parse(sessionStorage.getItem('wizard'));
    let returnData = '';
    if (data && data['name']) {
      returnData = data['name'];
    }
    this.summaryName = returnData;
  }

  setMetaData() {
    let data = JSON.parse(sessionStorage.getItem('wizard'));
    let returnData = [
      { name: 'Start - End', formatting: 'dateRange' },
      { name: 'Type', formatting: '' },
      { name: 'Rate Card', formatting: '' },
      { name: 'Rate (' + this.currencyFormat + ') / Qty', formatting: '' },
      { name: 'Discount', formatting: 'discount' },
      { name: 'Value (' + this.currencyFormat + ')', formatting: '' },
    ];
    if (data) {
      let date: any;
      if (data['startDate'] && data['endDate']) {
        let startDate = parse(data['startDate'], 'yyyy-MM-dd', new Date());
        let startTime = parse(data['startTime'] ? data['startTime'] : '00:00:00', 'HH:mm:ss', new Date());
        startDate.setHours(startTime.getHours());
        startDate.setMinutes(startTime.getMinutes());

        let endDate = parse(data['endDate'], 'yyyy-MM-dd', new Date());
        let endTime = parse(data['endTime'] ? data['endTime'] : '00:00:00', 'HH:mm:ss', new Date());
        endDate.setHours(endTime.getHours());
        endDate.setMinutes(endTime.getMinutes());    

        date = new Date(startDate.getTime()).toISOString() + ',' + new Date(endDate.getTime()).toISOString();
      } else if (data['lineItemDateRange']) {
        date = data['lineItemDateRange'];
      }
      if (date) {
        let dateValue = this.dateRangeTimePipe.transform(date);
        returnData[0]['value'] = dateValue === null ? '-' : dateValue;
      }
      if (data['lineitem_type']) {
        returnData[1]['value'] = data['lineitem_type'];
      } else if (data['type'] && this.lineItemOptions) {
        let item = this.lineItemOptions.find(item => item.id === data['lineItemOption']);
        if (item) {
          returnData[1]['value'] = item.name;
        }
      }
      if (data['rateDetails']) {
        returnData[2]['value'] = data['rateDetails'].split('/')[1];
      }
      if (data['rateCardJourney'] && data['rateCardJourney'][0]) {
        returnData[2]['value'] = data['rateCardJourney'][0]['name'];
      }
      if (data['rate'] || data['quantity']) {
        returnData[3]['value'] = (data['rate'] ? data['rate'] : '-') + ' / ' + (data['quantity'] ? data['quantity'] : '-');
      }
      if (data['rate'] && data['originalRate']) {
        returnData[4]['value'] = (((data['originalRate'] - Number(data['rate'])) / (data['originalRate'])) * 100).toString();
      }
      if (data['value']) {
        returnData[5]['value'] = data['value'];
      }
    }

    this.metaData = returnData;
  }

  setSummaryData() {
    this.setSummaryName();
    this.setMetaData();
    this.setTargetingData();
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(title: string, success: boolean, error: string, id: string) {
    let type = (this.isDuplicateData ? 'Duplicate' : (this.id ? 'Update' : 'Create'));
    let timeTaken = new Date().getTime() - this.activityStartTime;
    this.mixpanelService.wizardEvent(title, type, success, error, id, timeTaken);
  }
}
