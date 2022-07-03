import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { debounceTime } from 'rxjs/operators';
import { Subscription, combineLatest } from 'rxjs';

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
  fields: any;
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

  constructor(private dataShare: DataShareService, private service: ApiService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 40 });
    this.externalData = JSON.parse(sessionStorage.getItem('wizard'));
    if (this.externalData?.rateJourney && this.externalData?.rateCard) {
      this.selectedRateCardJourney = this.externalData.rateJourney;
      this.selectedRateCardId = this.externalData.rateCard;
    } else {
      this.treeLoaded = true;
    }
    this.rateCardSubscription = this.dataShare.getRateCardJourney().subscribe(result => {
      if (Object.entries(result).length > 0) {
        if (result?.['rateCard']?.['id'] && result?.['path']) {
          this.selectedRateCardJourney = result['path'];
          this.selectedRateCardId = result?.['rateCard']?.['id'];
          this.selectedRateCard = result;
          this.setFormValues();
        }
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
    const lead = JSON.parse(sessionStorage.getItem('wizard'))['lead'];
    this.service.getLead(lead['id'].toString().concat("/getExchangeRate"), { 'rateId': rateId['rateCard']['id'] }).subscribe(result => {
      this.fields.fields.forEach((field: any) => {
        if (field.key === "originalRate") {
          if (!field['metaData']) {
            field['metaData'] = {};
          }
          field['metaData']['labelTooltip'] = "1 " + result['baseCurrencyShortForm'] + " = " + result['exchangeRate'] + " " + result['targetCurrencyShortForm'];
          this.form.get('originalRate').setValue(this.selectedRateCard['rateCard']['value'] * result['exchangeRate']);
        }
      });
    }, (error) => {
      this.fields.fields.forEach((field: any) => {
        if (field.key === "originalRate") {
          if (!field['metaData']) {
            field['meta'] = {};
          }
          field['metaData']['labelTooltip'] = null;
        }
      });
    });
  }

  searchRateCard(ev: any) {
    this.searchString = ev.target.value;
  }

  outputFormGroup(event: UntypedFormGroup) {
    this.form = event;
    if (this.discountSubscription) {
      this.discountSubscription.unsubscribe();
    }
    this.discountSubscription = combineLatest([
      this.form.get('rate').valueChanges.pipe(),
      this.form.get('quantity').valueChanges.pipe(),
      this.form.get('originalRate').valueChanges.pipe()
    ]).pipe(debounceTime(500)).subscribe(change => {
      let val = { rate: this.form.get('rate').value, quantity: this.form.get('quantity').value, originalRate: this.form.get('originalRate').value };
      if (val['rate'] || val['quantity'] || val['quantity'] === 0 || val['rate'] === 0) {
        this.service.getRateCardValues(this.selectedRateCardJourney[0].id).subscribe(result => {
          if (this.selectedRateCard && this.selectedRateCard['divider']) {
            this.selectedRateCard['divider'] = result['divider'];
            if (val['quantity'] || val['quantity'] === 0) {
              this.form.get('original_value').setValue((this.form.get('originalRate').value * val['quantity']) / this.selectedRateCard['divider']);
            }
            if (val['rate']) {
              this.form.get('value').setValue(Number(((val['rate'] * val['quantity']) / this.selectedRateCard['divider']).toFixed(this.decimalPlaces)));
            } else {
              this.form.get('value').setValue(Number(((this.form.get('rate').value * val['quantity']) / this.selectedRateCard['divider']).toFixed(this.decimalPlaces)));
            }
          }
        })
      }
      if (val['originalRate'] && (val['rate'] || val['rate'] === 0)) {
        this.discount = ((val['originalRate'] - val['rate']) / val['originalRate']) * 100;
      }
    });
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
      this.form.get('rateCard').setValue(this.selectedRateCard['rateCard'] && this.selectedRateCard['rateCard']['id'] ? this.selectedRateCard['rateCard']['id'] : '');
      this.form.get('originalRate').setValue(this.selectedRateCard['rateCard'] && (this.selectedRateCard['rateCard']['value'] || this.selectedRateCard['rateCard']['value'] === 0) ? this.setOriginalRateValue() : '');
      if (this.form.controls['platform_type']) {
        this.form.get('platform_type').setValue(this.selectedRateCard['platform_type_name'] ? this.selectedRateCard['platform_type_id'] : '');
      }
      this.addActualRateExchangeInformation(this.selectedRateCard);
      this.setBillableMetric();
      this.cdr.detectChanges();
    }
  }

  submitForm(event: any) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    if (!data) {
      data = {};
    }
    Object.assign(data, event);
    Object.assign(data, {
      discount: this.discount
    });
    sessionStorage.setItem("wizard", JSON.stringify(data));
    setTimeout(() => {
      this.valueUpdated.emit(true);
    }, 200);
  }

  saveProcessedData(event: any) {
    let data = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    let changedFieldsArr = JSON.parse(sessionStorage.getItem("fieldsProcessed"));
    if (!data) {
      data = {};
    }
    if (!changedFieldsArr) {
      changedFieldsArr = [];
    }
    changedFieldsArr = changedFieldsArr.concat(Object.keys(event));
    Object.assign(data, event);
    sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
    sessionStorage.setItem("fieldsProcessed", JSON.stringify(changedFieldsArr));
  }

  formConfig(fields: any) {
    this.fields = fields;
    if (fields?.meta?.decimalPlaces) {
      this.decimalPlaces = fields.meta['decimalPlaces'];
    }
  }

  setBillableMetric() {
    if(this.fields?.fields && Array.isArray(this.fields.fields)) {
      const billableMetricField = this.fields.fields.filter(el => el.key === 'billable_metric');
      if(this.selectedRateCard?.['path'] && billableMetricField?.[0]?.metaData && !this.form['isEditForm']) {
        const value = billableMetricField[0].metaData['subLookUp']['value'];
        const url = billableMetricField[0].metaData['subLookUp']['fieldUrl'];
        const index = this.selectedRateCard['path'].findIndex(el => el.name === value || el.name.includes(value));
        if(index > -1 && url) {
          this.service.getBaseURL(url).subscribe(result => {
            if (result?.results?.[0]) {
              this.form.get('billable_metric').setValue(result.results[0]);
            }
          });
        }
      }
    }
  }

  ngOnDestroy() {
    this.rateCardSubscription.unsubscribe();
    this.discountSubscription.unsubscribe();
  }
}
