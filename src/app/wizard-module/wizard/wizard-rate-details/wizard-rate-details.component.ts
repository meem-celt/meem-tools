import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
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
  externalData: any = {};
  newFormName: string;

  constructor(
    private dataShare: DataShareService,
    private service: ApiService
  ) { }

  ngOnInit(): void {
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 40 });
    this.rateCardSubscription = this.dataShare.getRateCardJourney().subscribe(result => {
      if (Object.entries(result).length > 0) {
        this.selectedRateCardJourney = result['path'];
        this.selectedRateCardId = result['rateCard']['id'];
        this.selectedRateCard = result;
        if (this.selectedRateCard && Object.entries(this.selectedRateCard).length > 0 && this.formLoaded) {
          this.form.get('journey').setValue(this.selectedRateCard['journey']['name']);
          this.form.get('rateCard').setValue(this.selectedRateCard['rateCard']['id']);
          this.form.get('originalRate').setValue(this.selectedRateCard['rateCard']['value']);
          this.addActualRateExchangeInformation(this.selectedRateCard);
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

  resetExpandCollapse(event) {
    if (event) {
      this.expandAll = false;
      this.collapseAll = false;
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

  // setDisabledInputs() {
  //   let disabledInputs = ['rateCard', 'originalRate', 'original_value', 'value', 'journey'];
  //   disabledInputs.forEach(input => {
  //     this.form.get(input).disable();
  //   });
  // }

  searchRateCard(ev) {
    this.searchString = ev.target.value;
  }

  outputFormGroup(event: FormGroup) {
    this.form = event;
    combineLatest([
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
              this.form.get('value').setValue((val['rate'] * val['quantity']) / this.selectedRateCard['divider']);
            } else {
              this.form.get('value').setValue((this.form.get('rate').value * val['quantity']) / this.selectedRateCard['divider']);
            }
          }
        })
      }
    });

    if (this.id) {
      this.service.getLineItem(this.id, this.params).subscribe(result => {
        this.externalData = result;
        this.selectedRateCardJourney = result['rateJourney'];
        this.selectedRateCardId = result['rateCard'];
        this.setFormValues();
        // if (result['customDuration']) {
        //   this.customDuration = result['customDuration'];
        // }
      });
    } else {
      this.setFormValues();
    }
  }

  setOriginalRateValue() {
    return (this.selectedRateCard['rateCard']['value'].toString()).includes('.') ? this.selectedRateCard['rateCard']['value'].toFixed(this.decimalPlaces) : this.selectedRateCard['rateCard']['value'];
  }

  setFormValues() {
    if (this.selectedRateCard && Object.entries(this.selectedRateCard).length > 0 && this.formLoaded) {
      this.form.get('journey').setValue(this.selectedRateCard['journey'] && this.selectedRateCard['journey']['name'] ? this.selectedRateCard['journey']['name'] : '');
      this.form.get('rateCard').setValue(this.selectedRateCard['rateCard'] && this.selectedRateCard['rateCard']['id'] ? this.selectedRateCard['rateCard']['id'] : '');
      this.form.get('originalRate').setValue(this.selectedRateCard['rateCard'] && this.selectedRateCard['rateCard']['value'] ? this.setOriginalRateValue() : '');
      this.addActualRateExchangeInformation(this.selectedRateCard);
    }
  }

  submitForm(event) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    if (!data) {
      data = {};
    }
    Object.assign(data, event);
    sessionStorage.setItem("wizard", JSON.stringify(data));
    setTimeout(() => {
      this.valueUpdated.emit(true);
    }, 200);
  }

  saveProcessedData(event) {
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
    if (fields?.meta?.decimalPlaces) {
      this.decimalPlaces = fields.meta['decimalPlaces'];
    }
  }

  ngOnDestroy() {
    this.rateCardSubscription.unsubscribe();
    this.formSubscription.unsubscribe();
  }
}
