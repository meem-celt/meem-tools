import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { debounceTime } from 'rxjs/operators';
import { FieldControlService } from '../../../../shared-module/custom-forms/_service/field-control.service';
import { Subscription, combineLatest } from 'rxjs';

@Component({
  selector: 'app-bulk-rate-details',
  templateUrl: './bulk-rate-details.component.html',
  styleUrls: ['./bulk-rate-details.component.scss']
})
export class BulkRateDetailsComponent implements OnInit {
  @Output() public formValid = new EventEmitter<boolean>();
  @Output() public processedValues = new EventEmitter<any>();
  @Input() id: number;
  @Input() submit;
  @Input() externalData: any = [];

  fields: any[] = [];
  params = '?fields=rateCard,rate,originalRate,quantity,value,original_value,rateJourney,billable_metric';
  form: FormGroup;

  title = 'rateDetailsComponent';
  localIndex = 1;

  // Expand and Collapse Booleans
  expandAll: boolean = false;
  collapseAll: boolean = false;
  formLoaded: boolean = false;
  setPrependColor: boolean = false;

  rateCardSubscription: Subscription;

  // Rate Card Id & Journey
  selectedRateCardId = null;
  selectedRateCard;
  selectedRateCardJourney = {};

  // Search String
  searchString: string = '';

  constructor(
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private service: ApiService,
  ) {
  }

  ngOnInit(): void {
    this.form = this.fieldCS.toFormGroup([]);

    this.rateCardSubscription = this.dataShare.getRateCardJourney().subscribe(result => {
      if (Object.entries(result).length > 0) {
        this.selectedRateCardJourney = result['path'];
        this.selectedRateCardId = result['rateCard']['id'];
        this.selectedRateCard = result;
        this.setFormValues();
      }
    });

    this.getFormValues(this.title);
    this.form.valueChanges.subscribe(() => {
      this.formValid.emit(this.form.valid);
    })
  }

  resetExpandCollapse(event) {
    if (event) {
      this.expandAll = false;
      this.collapseAll = false;
    }
  }

  ngOnChanges(changes) {
    if (changes.externalData && changes.externalData.currentValue) {
      this.externalData = changes.externalData.currentValue;
    }
    if (changes.id && changes.id.currentValue) {
      this.id = changes.id.currentValue;

      if (this.fields.length > 0) {
        this.formLoaded = false;
        this.form.reset();
        this.selectedRateCardId = null;
        this.selectedRateCardJourney = {};
        this.updateFormValues();
      }
    }
    if (changes.submit && changes.submit.currentValue !== changes.submit.previousValue) {
      if (this.form && this.fields) {
        let values = this.form.getRawValue();
        let processedValue = { ...values, rateCardJourney: this.selectedRateCardJourney };
        this.processedValues.emit(processedValue);
      }
    }
  }

  updateFormValues() {
    if (this.id !== null) {
      let formFields = this.fieldCS.populateValuesToFormFields(this.fields, this.externalData);
      this.fields = this.fieldCS.toFormFieldObjects(formFields);
      this.fieldCS.setValueToFormControl(this.form, this.fields, this.externalData);

      if (this.externalData['rateJourney'] && this.externalData['rateCard']) {
        this.selectedRateCardJourney = this.externalData['rateJourney'];
        this.selectedRateCardId = this.externalData['rateCard'];
        this.form.get('journey').setValue(this.selectedRateCardJourney[0]['name']);
        this.addActualRateExchangeInformation({"rateCard": {"id": this.selectedRateCardId}});
      }
      
      setTimeout(() => {
        this.formLoaded = true;
      }, 1200);
    } else {
      if (this.id === null) {
        this.form.reset();
        this.selectedRateCardId = null;
        this.selectedRateCardJourney = {};
      }
    }
  }

  getFormValues(formGroup) {
    this.service.getFormGroupConfiguration(formGroup).subscribe(result => {
      if (Array.isArray(result.results)) {
        this.loadForm(result.results);
      }
    })
  }

  // Set Form Values Based on rate card selection
  setFormValues() {
    if (this.selectedRateCard && Object.entries(this.selectedRateCard).length > 0 && this.formLoaded) {
      this.form.get('journey').setValue(this.selectedRateCard['journey']['name']);
      this.form.get('rateCard').setValue(this.selectedRateCard['rateCard']['id']);
      this.form.get('originalRate').setValue(this.selectedRateCard['rateCard']['value']);
      this.addActualRateExchangeInformation(this.selectedRateCard);
    }
  }

  addActualRateExchangeInformation(rateId) {
    // const lead = JSON.parse(localStorage.getItem('lineItem'))['lead'];
    // this.service.getLead(lead['id'].toString().concat("/getExchangeRate"), {'rateId': rateId['rateCard']['id']}).subscribe(result => {
    //   this.fields.forEach(field => {
    //     if (field.key === "originalRate") {
    //       if (!field['metaData']) {
    //         field['metaData'] = {};
    //       }
    //       field['metaData']['labelTooltip'] = "1 " + result['baseCurrencyShortForm'] + " = " + result['exchangeRate'] + " " + result['targetCurrencyShortForm'];
    //       this.form.get('originalRate').setValue(this.selectedRateCard['rateCard']['value'] * result['exchangeRate']);
    //     }
    //   });
    // }, (error) => {
      this.fields.forEach(field => {
        if (field.key === "originalRate") {
          if (!field['metaData']) {
            field['meta'] = {};
          }
          field['metaData']['labelTooltip'] = null;
        }
      });
    // });
  }

  setDisabledInputs() {
    let disabledInputs = ['rateCard', 'originalRate', 'original_value', 'value', 'journey'];

    disabledInputs.forEach(input => {
      this.form.get(input).disable();
    })
  }

  searchRateCard(ev) {
    this.searchString = ev.target.value;
  }

  loadForm(formData) {
    formData.forEach(fields => {
      this.fields = this.fieldCS.toExistingFormFieldObjects(this.fields, fields['fields']);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
      this.setDisabledInputs();
      this.updateFormValues();
    });

    // Subscribe to form changes to set rates.
    combineLatest([
      this.form.get('rate').valueChanges.pipe(),
      this.form.get('quantity').valueChanges.pipe(),
      this.form.get('originalRate').valueChanges.pipe(),
    ])
      .pipe(debounceTime(500))
      .subscribe(change => {
        let val = {rate: this.form.get('rate').value, quantity: this.form.get('quantity').value, originalRate: this.form.get('originalRate').value};
        if (val['rate'] || val['quantity'] || val['quantity'] === 0 || val['rate'] === 0) {
          if (this.selectedRateCardJourney && this.selectedRateCardJourney[0]) {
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
            });
          }
        }
    })

    if (this.externalData) {
      let values = Object.create(this.externalData);
      let valueKeys = Object.keys(values);

      Object.keys(this.form.controls).forEach(key => {
        if (valueKeys.includes(key)) {
          this.form.get(key).setValue(values[key]);
        }
      })

      if (values['rateCard'] && values['rate']) {
        this.selectedRateCardId = values['rateCard'];
        this.selectedRateCardJourney = values['rateCardJourney'];
      }
    }
    setTimeout(() => {
      this.formLoaded = true;
    }, 1200);
    this.setFormValues();
  }

  ngOnDestroy() {
    // this.rateCardSubscription.unsubscribe();
  }
}