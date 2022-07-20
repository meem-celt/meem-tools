import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { debounceTime } from 'rxjs/operators';
import { Subscription, combineLatest } from 'rxjs';
import { VoiroUtility } from 'src/app/_utility/voiro.utility';
import { differenceInDays, format } from 'date-fns';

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
  form: FormGroup;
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

  constructor(private dataShare: DataShareService, private service: ApiService,
    private cdr: ChangeDetectorRef) { }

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
        this.selectedRateCardJourney = result['path'];
        if (result?.['rateCard']?.['id']) {
          this.selectedRateCardId = result['rateCard']['id'];
        }
        this.selectedRateCard = result;
        this.setFormValues();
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
      this.formConfig.fields.forEach((field: any) => {
        if (field.key === "originalRate") {
          if (!field['metaData']) {
            field['metaData'] = {};
          }
          field['metaData']['labelTooltip'] = "1 " + result['baseCurrencyShortForm'] + " = " + result['exchangeRate'] + " " + result['targetCurrencyShortForm'];
          this.form.get('originalRate').setValue(this.selectedRateCard['rateCard']['value'] * result['exchangeRate']);
        }
      });
    }, (error) => {
      this.formConfig.fields.forEach((field: any) => {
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

  setLineItemName(change) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    let processedData = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    let lineItemName = (this.externalData?.category?.short_form? this.externalData.category.short_form + '_' :  '') 
                          + (this.externalData?.brand?.name?  this.externalData.brand.name + '_' : '')
                          + (change?.[0]? format(change[0], 'MMMd') + '_' : '')
                          + (change?.[1]? format(change[1], 'MMMd') : '')

    lineItemName = lineItemName.endsWith('_')? lineItemName.slice(0, -1): lineItemName;
    sessionStorage.setItem("wizard", JSON.stringify(Object.assign(data, {'name': lineItemName})));
    sessionStorage.setItem("wizardProcessed", JSON.stringify(Object.assign(processedData, {'name': lineItemName})));
  }

  outputFormGroup(event: FormGroup) {
    this.form = event;
    if (this.discountSubscription) {
      this.discountSubscription.unsubscribe();
    }
    if(this.formConfig?.meta?.enableFlipkartLogics) {
      this.doFlipkartRateLogics()
    } else {
      this.discountSubscription = combineLatest([
        this.form.get('rate').valueChanges.pipe(),
        this.form.get('quantity').valueChanges.pipe(),
        this.form.get('originalRate').valueChanges.pipe()
      ]).pipe(debounceTime(500)).subscribe(change => {
        let val = { rate: parseFloat(this.form.get('rate').value), quantity: parseInt(this.form.get('quantity').value), originalRate: parseFloat(this.form.get('originalRate').value)};
  
        if (val['rate'] || val['quantity'] || val['quantity'] === 0 || val['rate'] === 0) {
          let data = {
            quantity: val['quantity'],
            revenueType: this.selectedRateCard['revenueTypeDict'],
            startDate: this.externalData['startDate'],
            endDate: this.externalData['endDate']
          };
          this.form.get('original_value').setValue(VoiroUtility.rateCalcForGoal({ rate: val['originalRate'], ...data }));
          this.form.get('value').setValue(Number(VoiroUtility.rateCalcForGoal({ rate: val['rate'], ...data }).toFixed(this.decimalPlaces)));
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
      this.form.get('rateCard').setValue(this.selectedRateCard?.rateCard?.id ? this.selectedRateCard['rateCard']['id'] : (this.selectedRateCardId ? this.selectedRateCardId : ''));
      if (this.selectedRateCard['rateCard'] && (this.selectedRateCard['rateCard']['value'] || this.selectedRateCard['rateCard']['value'] === 0)) {
        this.form.get('originalRate').setValue(this.setOriginalRateValue());
      }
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
    if(Object.keys(event.rateCard).length && event.rateCard.id) {
      event.rateCard = event.rateCard.id;
    }
    changedFieldsArr = changedFieldsArr.concat(Object.keys(event));
    Object.assign(data, event);
    sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
    sessionStorage.setItem("fieldsProcessed", JSON.stringify(changedFieldsArr));
  }

  formConfiguration(formConfig: any) {
    this.formConfig = formConfig;
    if (formConfig?.meta?.decimalPlaces) {
      this.decimalPlaces = formConfig.meta['decimalPlaces'];
    }
  }

  setBillableMetric() {
    if(this.formConfig?.fields && Array.isArray(this.formConfig.fields)) {
      const billableMetricField = this.formConfig.fields.filter(el => el.key === 'billable_metric');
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

  doFlipkartRateLogics() {
    if(this.externalData?.ticket_status == "Completed" || this.externalData?.disable_fields_on_successful_neo_push) {
      this.rateCardTreeDisabled = true;
    } else {
      this.rateCardTreeDisabled = false;
    }
    this.form.get('lineItemDateRange').valueChanges.subscribe(change => {
      setTimeout(() => { //control becomes dirty after some time on value change, so added a settimeout
        if(this.form.get('lineItemDateRange').touched) {
          this.setLineItemName(change);
        }
      },);
    })
    this.discountSubscription = combineLatest([
      this.form.get('rate').valueChanges.pipe(),
      this.form.get('original_value').valueChanges.pipe(),
      this.form.get('originalRate').valueChanges.pipe()
    ]).pipe(debounceTime(500)).subscribe(change => { 
      this.setQuantityandValueForFlipkart()
    })
  }

  setQuantityandValueForFlipkart() {
    let val = { rate: parseFloat(this.form.get('rate').value), originalRate: parseFloat(this.form.get('originalRate').value), original_value: parseFloat(this.form.get('original_value').value)};
    const numberofDays = differenceInDays(new Date(this.form.get('lineItemDateRange')?.value?.[1]), new Date(this.form.get('lineItemDateRange')?.value?.[0])) + 1 || 1
    const unitCostDivider = this.selectedRateCard?.['revenueTypeDict']?.unitCostDivider || 1;

    const percentageRevenueTypes = ['CPT', 'CPTS', 'CPD', 'SOV%'];
    const quantityEquationMap = {
      "CPM": (val['original_value'] / val['originalRate']) * unitCostDivider,
      "CPC": val['original_value'] / val['originalRate'],
      "vCPM": (val['original_value'] / val['originalRate'])  * unitCostDivider,
      "CPT": (val['original_value'] * 100) / (val['originalRate'] * numberofDays),
      "CPTS": (val['original_value'] * 100) / (val['originalRate'] * numberofDays),
      "CPD": (val['original_value'] * 100) / (val['originalRate'] * numberofDays),
      "SOV%": (val['original_value'] * 100) / (val['originalRate'] * numberofDays),
      "defaultEquation": (val['original_value'] / val['originalRate']) * unitCostDivider,
    }

    const quantity = Math.floor(quantityEquationMap[this.selectedRateCard?.['revenueTypeDict']?.name] || quantityEquationMap['defaultEquation']);
    this.form.get('quantity').setValue(quantity)
    
    if(percentageRevenueTypes.includes(this.selectedRateCard?.['revenueTypeDict']?.name)) {
      const netBudget = val['original_value'] - (val['original_value'] * ((val['originalRate'] - val['rate']) / val['originalRate']))
      this.form.get('value').setValue(netBudget);
    } else {
      this.form.get('value').setValue((val['rate'] * quantity) / unitCostDivider);
    }
  }

  ngOnDestroy() {
    this.rateCardSubscription.unsubscribe();
    this.discountSubscription.unsubscribe();
  }
}
