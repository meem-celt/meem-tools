import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { parse } from 'date-fns';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { WizardService } from '../../_service/wizard.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Utility } from 'src/app/_helper/utils';
import { DateRangeTimePipe } from '../../../shared-module/_pipes/dateRangeTimePipe/dateRangeTime.pipe';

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
  metaDataConfig: any = {
    mode: 'dark'
  }
  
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
          // this.dataShare.toggleWizardState({ 'open': true, 'id': null, 'type': this.pageName, 'title': this.wizardTitle, 'createAnother': true, 'customDisplayData': false });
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

  setSummaryData() {
    this.setSummaryName();
    this.metaData = JSON.parse(sessionStorage.getItem('wizard'));
    this.setTargetingData();
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(title: string, success: boolean, error: string, id: string) {
    let type = (this.isDuplicateData ? 'Duplicate' : (this.id ? 'Update' : 'Create'));
    let timeTaken = new Date().getTime() - this.activityStartTime;
    this.mixpanelService.wizardEvent(title, type, success, error, id, timeTaken);
  }
}
