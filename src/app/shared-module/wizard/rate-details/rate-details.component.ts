import { Component, OnInit, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { debounceTime } from 'rxjs/operators';
import { FieldControlService } from '../../../shared-module/custom-forms/_service/field-control.service';
import { WizardService } from '../_service/wizard.service';
import { Subscription, combineLatest } from 'rxjs';

@Component({
  selector: 'app-rate-details',
  templateUrl: './rate-details.component.html',
  styleUrls: ['./rate-details.component.scss']
})
export class RateDetailsComponent implements OnInit {
  @Output() valueUpdated = new EventEmitter<boolean>();
  @Output() isFormValid = new EventEmitter<boolean>();
  @Input() id: number;
  @Input() submit: number;
  @Input() formName: string;
  @Input() duplicateData: boolean;
  fields: any[] = [];
  params = '?fields=rateCard,rate,originalRate,quantity,value,original_value,rateJourney,billable_metric,customDuration';
  form: FormGroup;
  expandAll: boolean = false;
  collapseAll: boolean = false;
  formLoaded: boolean = false;
  setPrependColor: boolean = false;
  rateCardSubscription: Subscription;
  formSubscription: Subscription;
  selectedRateCardId = null;
  selectedRateCard: any;
  selectedRateCardJourney = {};
  searchString: string = '';
  type = '';
  initialLoad = true;
  customDuration: number;
  decimalPlaces = 2;

  constructor(
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private wizardService: WizardService,
    private service: ApiService,
  ) { }

  ngOnInit(): void {
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 40 });
    this.form = this.fieldCS.toFormGroup([]);
    this.rateCardSubscription = this.dataShare.getRateCardJourney().subscribe(result => {
      if (Object.entries(result).length > 0) {
        this.selectedRateCardJourney = result['path'];
        this.selectedRateCardId = result['rateCard']['id'];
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
          this.getFormValues(this.type != '' ? (this.formName + '_' + this.type) : this.formName);
        }
      }
    });
    this.getFormValues(this.type != '' ? (this.formName + '_' + this.type) : this.formName);
    this.form.statusChanges.subscribe(() => {
      this.isFormValid.emit(this.form.valid);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes.submit.firstChange) {
      this.onSubmit();
    }
  }

  resetExpandCollapse(event) {
    if (event) {
      this.expandAll = false;
      this.collapseAll = false;
    }
  }

  updateFormValues() {
    if (this.id !== null && this.submit <= 1) {
      this.service.getLineItem(this.id, this.params).subscribe(result => {
        let formFields = this.fieldCS.populateValuesToFormFields(this.fields, result);
        this.fields = this.fieldCS.toFormFieldObjects(formFields);
        this.fieldCS.setValueToFormControl(this.form, this.fields, result);
        this.selectedRateCardJourney = result['rateJourney'];
        this.selectedRateCardId = result['rateCard'];
        this.form.get('journey').setValue(this.selectedRateCardJourney[0]['name']);
        this.addActualRateExchangeInformation({ "rateCard": { "id": this.selectedRateCardId } });
        if (result['customDuration']) {
          this.customDuration = result['customDuration'];
        }
      });
      setTimeout(() => {
        this.dataShare.setLoaderState({ loading: false });
        this.formLoaded = true;
      }, 1200);
    } else {
      if (this.id === null && this.form['isEditForm']) {
        this.form.reset();
        this.selectedRateCardId = null;
        this.selectedRateCardJourney = {};
      }
    }
  }

  getFormValues(formGroup) {
    if (this.formSubscription) {
      this.formSubscription.unsubscribe();
    }
    this.formSubscription = this.service.getFormGroupConfiguration(formGroup).subscribe(result => {
      if (Array.isArray(result.results)) {
        this.loadForm(result.results);
      }
    });
  }

  setOriginalRateValue() {
    return (this.selectedRateCard['rateCard']['value'].toString()).includes('.') ? this.selectedRateCard['rateCard']['value'].toFixed(this.decimalPlaces) : this.selectedRateCard['rateCard']['value'];
  }

  // Set Form Values Based on rate card selection
  setFormValues() {
    if (this.selectedRateCard && Object.entries(this.selectedRateCard).length > 0 && this.formLoaded) {
      this.form.get('journey').setValue(this.selectedRateCard['journey'] && this.selectedRateCard['journey']['name'] ? this.selectedRateCard['journey']['name'] : '');
      this.form.get('rateCard').setValue(this.selectedRateCard['rateCard'] && this.selectedRateCard['rateCard']['id'] ? this.selectedRateCard['rateCard']['id'] : '');
      this.form.get('originalRate').setValue(this.selectedRateCard['rateCard'] && (this.selectedRateCard['rateCard']['value'] || this.selectedRateCard['rateCard']['value'] === 0) ? this.setOriginalRateValue() : '');
      this.form.get('platform_type').setValue(this.selectedRateCard['platform_type_name'] ? this.selectedRateCard['platform_type_id'] : '');
      this.addActualRateExchangeInformation(this.selectedRateCard);
      this.setBillableMetric();
    }
  }

  addActualRateExchangeInformation(rateId) {
    const lead = JSON.parse(sessionStorage.getItem('wizard'))['lead'];
    this.service.getLead(lead['id'].toString().concat("/getExchangeRate"), { 'rateId': rateId['rateCard']['id'] }).subscribe(result => {
      this.fields.forEach(field => {
        if (field.key === "originalRate") {
          if (!field['metaData']) {
            field['metaData'] = {};
          }
          field['metaData']['labelTooltip'] = "1 " + result['baseCurrencyShortForm'] + " = " + result['exchangeRate'] + " " + result['targetCurrencyShortForm'];
          this.form.get('originalRate').setValue(this.selectedRateCard['rateCard']['value'] * result['exchangeRate']);
        }
      });
    }, (error) => {
      this.fields.forEach(field => {
        if (field.key === "originalRate") {
          if (!field['metaData']) {
            field['meta'] = {};
          }
          field['metaData']['labelTooltip'] = null;
        }
      });
    });
  }

  onSubmit() {
    let values = this.form.getRawValue();

    let currentVal = JSON.parse(sessionStorage.getItem('wizard'));
    let newVal = { ...currentVal, ...values, rateCardJourney: this.selectedRateCardJourney }

    sessionStorage.setItem('wizard', JSON.stringify(newVal));
  }

  setDisabledInputs() {
    let disabledInputs = ['rateCard', 'originalRate', 'original_value', 'value', 'journey'];
    disabledInputs.forEach(input => {
      this.form.get(input).disable();
    });
  }

  searchRateCard(ev) {
    this.searchString = ev.target.value;
  }

  loadForm(formData) {
    this.fields = [];
    formData.forEach(fields => {
      this.fields = this.fieldCS.toExistingFormFieldObjects(this.fields, fields['fields']);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
      this.setDisabledInputs();
      if(fields && fields.meta) {
        if(fields.meta['decimalPlaces']) {
          this.decimalPlaces = fields.meta['decimalPlaces'];
        }
      }
      if (this.initialLoad) {
        this.updateFormValues();
        this.initialLoad = false;
      } else if (!this.form.controls['customDuration'].value && this.customDuration) {
        this.form.controls['customDuration'].setValue(this.customDuration);
      }
    });

    // Subscribe to form changes to set rates.
    combineLatest([
      this.form.get('rate').valueChanges.pipe(),
      this.form.get('quantity').valueChanges.pipe(),
      this.form.get('originalRate').valueChanges.pipe(),
    ])
      .pipe(debounceTime(500))
      .subscribe(change => {
        let val = { rate: this.form.get('rate').value, quantity: this.form.get('quantity').value, originalRate: this.form.get('originalRate').value };
        if (val['rate'] || val['quantity'] || val['quantity'] === 0 || val['rate'] === 0) {
          this.service.getRateCardValues(this.selectedRateCardJourney[0].id).subscribe(result => {
            if (this.selectedRateCard && this.selectedRateCard['divider']) {
              this.selectedRateCard['divider'] = result['divider'];
              if (val['quantity'] || val['quantity'] === 0) {
                this.form.get('original_value').setValue((this.form.get('originalRate').value * val['quantity']) / this.selectedRateCard['divider']);
              }
              if (val['rate']) {
                this.form.get('value').setValue((val['rate'] * val['quantity']) / this.selectedRateCard['divider']);
              } else {
                this.form.get('value').setValue((this.form.get('rate').value * val['quantity']) / this.selectedRateCard['divider']);
              }
            }
          })
        }
      })

    if (sessionStorage.getItem('wizard')) {
      let values = JSON.parse(sessionStorage.getItem('wizard'));
      let valueKeys = Object.keys(values);

      Object.keys(this.form.controls).forEach(key => {
        if (valueKeys.includes(key)) {
          this.form.get(key).setValue(values[key]);
        }
      })

      if (values['rateCard'] && values['rate']) {
        this.selectedRateCardId = values['rateCard'] && values['rateCard'].hasOwnProperty('id') ? values['rateCard']['id'] : values['rateCard'];
        this.selectedRateCardJourney = values['rateCardJourney'] ? values['rateCardJourney'] : values['rateJourney'] ? values['rateJourney'] : [];
        if(this.selectedRateCardJourney && this.selectedRateCardJourney[0] &&
          this.selectedRateCardJourney[0].hasOwnProperty('name') && this.form.get('journey')) {
          this.form.get('journey').setValue(this.selectedRateCardJourney[0]['name']);
        }
      }
    }
    setTimeout(() => {
      this.dataShare.setLoaderState({ loading: false });
      this.formLoaded = true;
    }, 1200);
    this.setFormValues();
  }

  setBillableMetric() {
    if(this.fields && Array.isArray(this.fields)) {
      const billableMetricField = this.fields.filter(el => el.key === 'billable_metric');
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
    this.formSubscription.unsubscribe();
  }
}
