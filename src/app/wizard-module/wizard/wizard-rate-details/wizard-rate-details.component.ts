import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { debounceTime, startWith } from 'rxjs/operators';
import { Subscription, combineLatest, Observable } from 'rxjs';
import { VoiroUtility } from 'src/app/_utility/voiro.utility';
import { FlipkartService } from 'src/app/_services/flipkart.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Utility } from 'src/app/_helper/utils';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input.field';

@Component({
  selector: 'wizard-rate-details',
  templateUrl: './wizard-rate-details.component.html',
  styleUrls: ['./wizard-rate-details.component.scss']
})
export class WizardRateDetailsComponent implements OnInit {
  @Output() valueUpdated = new EventEmitter<boolean>();
  @Output() isFormValid = new EventEmitter<boolean>();
  @Input() id: number;
  @Input() submit: number;
  @Input() submitWithoutErrorField: number;
  @Input() formName: string;
  @Input() duplicateData: boolean;
  @Input() loaderPosition: number;
  formConfig: any;
  form: UntypedFormGroup;
  expandAll: boolean = false;
  collapseAll: boolean = false;
  setPrependColor: boolean = false;
  discountSubscription: Subscription;
  rateCardSubscription: Subscription;
  selectedRateCardId = null;
  selectedRateCard: any;
  selectedRateCardJourney = {};
  searchString: string = '';
  type = '';
  initialLoad = true;
  customDuration: number;
  decimalPlaces = 2;
  externalData: any = {};
  newFormName: string;
  discount: number;
  treeLoaded = false;
  rateCardTreeDisabled: boolean = false;
  setFields: any[] = [];
  exchangeRate: number;
  fieldConfiguration: BaseInputField<any>[];

  constructor(
    private dataShare: DataShareService,
    private service: ApiService,
    private cdr: ChangeDetectorRef,
    private flipkartService: FlipkartService,
    private apiService: ApiService,
    private utilService: UtilsService
    ) { }

  ngOnInit(): void {
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 40 });
    this.externalData = JSON.parse(sessionStorage.getItem('wizard'));
    if (this.externalData?.rateJourney && this.externalData?.rateCard) {
      this.selectedRateCardJourney = this.externalData.rateJourney;
      this.selectedRateCardId = this.externalData.rateCard?.id ? this.externalData.rateCard.id : this.externalData.rateCard;
    } else {
      this.treeLoaded = true;
    }
    this.rateCardSubscription = this.dataShare.getRateCardJourney().subscribe(result => {
      if (Object.entries(result).length > 0) {
        let wizard = JSON.parse(sessionStorage.getItem('wizard'));
        this.selectedRateCardJourney = result['path'];
        if (result?.['rateCard']?.['id']) {
          this.selectedRateCardId = result['rateCard']['id'];
        }
        wizard = {
          ...wizard,
          rateJourney: result['path'],
          rateCard: result['rateCard']
        };
        sessionStorage.setItem('wizard', JSON.stringify(wizard));
        this.selectedRateCard = result;
        this.setFormValues();
        this.setLineItemRangeData();
        let type = '';
        
        if (result['rateCardType']) {
          if (['videoDuration','videoDurationWithoutProration'].includes(result['rateCardType'])) {
            type = 'video';
          } else {
            type = '';
          }
        }

        if (type != this.type) {
          this.type = type;
          this.newFormName = this.type != '' ? (this.formName + '_' + this.type) : this.formName;
        }
      }
    });
    this.newFormName = this.type != '' ? (this.formName + '_' + this.type) : this.formName;
  }

  resetExpandCollapse(event: any) {
    if (event) {
      this.expandAll = false;
      this.collapseAll = false;
    }
  }

  addActualRateExchangeInformation(rateId: any) {
    if (!rateId) {
      return;
    }
    const lead = JSON.parse(sessionStorage.getItem('wizard'))['lead'];
    this.service.getLead(lead['id'].toString().concat('/getExchangeRate'), { 'rateId': rateId }).subscribe({ next: result => {
      if (result['baseCurrencyShortForm'] != result['targetCurrencyShortForm']) {
        const randomInt = Utility.getRandomNumberBetween(100, 999);
        this.formConfig.fields.forEach((field: any) => {
          if (field.key === 'originalRate') {
            if (!field['metaData']) {
              field['metaData'] = {};
            }
            field['metaData']['labelTooltip'] = '1 ' + result['baseCurrencyShortForm'] + ' = ' + result['exchangeRate'] + ' ' + result['targetCurrencyShortForm'];
            if (this.selectedRateCard['rateCard'] && (this.selectedRateCard['rateCard']['value'] || this.selectedRateCard['rateCard']['value'] === 0)) {
              this.form.get('originalRate').setValue(this.setOriginalRateValue() * result['exchangeRate']);
            }
            field.id = field.id + randomInt;
          }
        });
        this.exchangeRate = result['exchangeRate'];
        this.setFields = [...this.formConfig.fields];
      }
    }, error: error => {
      this.formConfig.fields.forEach((field: any) => {
        if (field.key === 'originalRate') {
          if (!field['metaData']) {
            field['meta'] = {};
          }
          field['metaData']['labelTooltip'] = null;
        }
      });
    }});
  }

  searchRateCard(ev: any) {
    this.searchString = ev.target.value;
  }

  outputFormGroup(event: UntypedFormGroup) {
    this.form = event;
    if (this.discountSubscription) {
      this.discountSubscription.unsubscribe();
    }
    if(this.formConfig?.meta?.enableFlipkartLogics) {
      const meta = this.formConfig.meta;
      this.rateCardTreeDisabled = this.flipkartService.isRateCardTreeDisabled(this.externalData)

      if(meta.lineItemNameFields?.length) {
        meta.lineItemNameFields?.forEach(control => {
          this.form.get(control)?.valueChanges.subscribe(change => {
            setTimeout(() => {
              if(this.form.get(control).touched) {
                this.flipkartService.setLineItemName(this.form, this.externalData, change);
              }
            },);
          })
        })
      }

      if(meta.rateCalculationFields?.length) {
        let lookUpkeysChangeListener: Observable<any>[] = [];
        meta.rateCalculationFields.forEach((field: string) => {
          field && this.form?.controls?.[field] ? lookUpkeysChangeListener.push(this.form.get(field).valueChanges.pipe(startWith(''))) : '';
        });
        this.discountSubscription = combineLatest(lookUpkeysChangeListener).pipe(debounceTime(500)).subscribe(change => {
          this.flipkartService.setQuantityandValueForFlipkart(this.form, this.selectedRateCard);
          if (this.form.controls['originalRate'] && this.form.controls['rate']) {
            let val = { rate: Number(this.form.controls['rate'].value), originalRate: Number(this.form.controls['originalRate'].value) };
            if (val['originalRate'] && (val['rate'] || val['rate'] === 0)) {
              this.discount = Number(100 - ((val['rate'] / val['originalRate']) * 100));
            }
          }
        });
      }

    } else {
      this.discountSubscription = combineLatest([
        this.form.get('rate').valueChanges.pipe(),
        this.form.get('quantity').valueChanges.pipe(),
        this.form.get('originalRate').valueChanges.pipe()
      ]).pipe(debounceTime(500)).subscribe(change => {
        let val = { rate: change[0], quantity: change[1], originalRate: change[2] };
  
        if (val['rate'] || val['quantity'] || val['quantity'] === 0 || val['rate'] === 0) {
          let data = {
            quantity: val['quantity'],
            revenueType: this.selectedRateCard['revenueTypeDict'],
            startDate: this.externalData['startDate'],
            endDate: this.externalData['endDate']
          };
          this.form.get('original_value').setValue(VoiroUtility.rateCalcForGoal({ rate: val['originalRate'], ...data }));
          this.form.get('value').setValue(Number(VoiroUtility.rateCalcForGoal({ rate: val['rate'], ...data }).toFixed(this.decimalPlaces)));
          this.form.get('original_value').markAsDirty();
          this.form.get('value').markAsDirty();
        }
        if (val['originalRate'] && (val['rate'] || val['rate'] === 0)) {
          this.discount = ((val['originalRate'] - val['rate']) / val['originalRate']) * 100;
        }
      });
    }
    setTimeout(() => {
      this.setFormValues();
    }, 1000);
  }

  setOriginalRateValue() {
    return (this.selectedRateCard['rateCard']['value'].toString()).includes('.') ? this.selectedRateCard['rateCard']['value'].toFixed(this.decimalPlaces) : this.selectedRateCard['rateCard']['value'];
  }

  setFormValues() {
    if (this.selectedRateCard && Object.entries(this.selectedRateCard).length > 0 && this.form) {
      this.form.get('rate_card_name').setValue(this.selectedRateCard['journey'] && this.selectedRateCard['journey']['name'] ? this.selectedRateCard['journey']['name'] : '');
      let newId = this.selectedRateCard?.rateCard?.id ? this.selectedRateCard['rateCard']['id'] : (this.selectedRateCardId ? this.selectedRateCardId : '');
      if (this.form.get('rateCard').value !== newId) {
        this.form.get('rateCard').markAsDirty();
      }
      this.form.get('rateCard').setValue(newId);
      if (this.selectedRateCard['rateCard'] && (this.selectedRateCard['rateCard']['value'] || this.selectedRateCard['rateCard']['value'] === 0)) {
        let newRate = this.exchangeRate ? (this.setOriginalRateValue() * this.exchangeRate) : this.setOriginalRateValue();
        if (this.form.get('originalRate').value !== newRate) {
          this.form.get('originalRate').markAsDirty();
        }
        this.form.get('originalRate').setValue(newRate);
      }
      if (this.form.controls['platform_type']) {
        let newPlatform = this.selectedRateCard['platform_type'] ?? null;
        if (this.form.get('platform_type').value !== newPlatform) {
          this.form.get('platform_type').markAsDirty();
        }
        this.form.get('platform_type').setValue(newPlatform);
      }
      if (this.form.controls['rate_card_property']) {
        this.form.get('rate_card_property').setValue(this.selectedRateCard['rate_card_property'] ? this.selectedRateCard['rate_card_property'] : null);
      }
      if (!this.exchangeRate) {
        this.addActualRateExchangeInformation(this.selectedRateCard?.rateCard?.id ? this.selectedRateCard['rateCard']['id'] : (this.selectedRateCardId ? this.selectedRateCardId : ''));
      } else {
        this.exchangeRate = null;
      }
      this.setBillableMetric();
      this.cdr.detectChanges();
    }
  }

  setLineItemRangeData() {
    if (this.formConfig?.meta?.enableFlipkartLogics && this.selectedRateCard?.journey?.id) {
      this.apiService.getRateCardProperty(this.selectedRateCard?.journey?.id).subscribe(res=> {
        if (res?.results?.[0]) {
          this.form.get('lineItemDateRange').setValue([new Date(res.results[0].startDate), new Date(res.results[0].endDate)]);
          this.form.controls['lineItemDateRange'].markAsDirty();
          this.cdr.detectChanges();
        }
      });
    }
  }

  submitForm(event: any) {
    if (event) {
      let data = this.utilService.setSubmitData(JSON.parse(sessionStorage.getItem('wizard')), event, this.fieldConfiguration);
      Object.assign(data, { discount: this.discount });
      sessionStorage.setItem('wizard', JSON.stringify(data));
    }
  }

  saveProcessedData(event: any) {
    if (event) {
      if (event?.rateCard && Object.keys(event?.rateCard)?.length && event?.rateCard?.id) {
        event.rateCard = event.rateCard.id;
      }
      let data = this.utilService.setSubmitData(JSON.parse(sessionStorage.getItem('wizardProcessed')), event, this.fieldConfiguration);
      sessionStorage.setItem('wizardProcessed', JSON.stringify(data));
    }
    setTimeout(() => {
      this.valueUpdated.emit(true);
    }, 200);
  }

  formConfiguration(formConfig: any) {
    this.formConfig = formConfig;
    if (formConfig?.meta?.decimalPlaces) {
      this.decimalPlaces = formConfig.meta['decimalPlaces'];
    }
  }

  setBillableMetric() {
    if(this.form?.get('billable_metric')) {
      if (this.selectedRateCard.hasOwnProperty("billableMetric") && this.selectedRateCard["billableMetric"] == "") {
        this.setBillableMetricValue(null);
      } else if (this.form.get('billable_metric') && this.selectedRateCard.hasOwnProperty("billableMetric") && this.selectedRateCard["billableMetric"]) {
        this.setBillableMetricValue({"id" : this.selectedRateCard['billableMetric'], "name": this.selectedRateCard["billableMetricName"] });
      } else {
        this.setBillableMetricValue(null);
      }
    }
  }

  setBillableMetricValue(value) {
    this.form.get('billable_metric').setValue(value);
    this.form.get('billable_metric').markAsDirty();
    this.form.get('billable_metric').markAsTouched();
  }

  ngOnDestroy() {
    if(this.rateCardSubscription) { this.rateCardSubscription.unsubscribe() };
    if(this.discountSubscription) { this.discountSubscription.unsubscribe() };
  }
}
