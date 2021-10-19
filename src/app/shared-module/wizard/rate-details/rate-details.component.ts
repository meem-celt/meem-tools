import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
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

  @Output() public formValid = new EventEmitter<boolean>();
  @Input() submitForm: boolean;
  @Input() id: number;
  @Input() index;
  @Input() control;

  fields: any[] = [];
  params = '?fields=rateCard,rate,originalRate,quantity,value,original_value,rateJourney,billable_metric,customDuration';
  form: FormGroup;
  visitStateArr = [];

  title = 'rateDetailsComponent';
  localIndex = 1;

  // Expand and Collapse Booleans
  expandAll: boolean = false;
  collapseAll: boolean = false;
  formLoaded: boolean = false;
  setPrependColor: boolean = false;

  rightClickSubscription: Subscription;
  rateCardSubscription: Subscription;
  formSubscription: Subscription;

  // Rate Card Id & Journey
  selectedRateCardId = null;
  selectedRateCard;
  selectedRateCardJourney = {};

  // Search String
  searchString: string = '';

  type = '';
  initialLoad = true;
  customDuration: number;

  constructor(
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private wizardService: WizardService,
    private service: ApiService,
  ) {
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 40 });
    this.form = this.fieldCS.toFormGroup([]);
    this.wizardService.getEditModesTabsVisited().subscribe(result => {
      this.visitStateArr = result;
    })

    this.rightClickSubscription = this.dataShare.getWizardRightClick().subscribe(state => {
      if (state['currentIndex'] === this.localIndex) {
        this.onSubmit();
      } else if (state['nextIndex'] === this.localIndex) {
        let values = JSON.parse(localStorage.getItem('lineItem'));
        let valueKeys = Object.keys(values);

        Object.keys(this.form.controls).forEach(key => {
          if (valueKeys.includes(key)) {
            this.form.get(key).setValue(values[key]);
          }
        })
      }
    })
    
    this.rateCardSubscription = this.dataShare.getRateCardJourney().subscribe(result => {
      if (Object.entries(result).length > 0) {
        this.selectedRateCardJourney = result['path'];
        this.selectedRateCardId = result['rateCard']['id'];
        this.selectedRateCard = result;
        this.setFormValues();

        if (result['rateCardType']) {
          let type = '';
          
          if (['videoDuration','videoDurationWithoutProration'].includes(result['rateCardType'])) {
            type = 'video';
          } else {
            type = '';
          }
  
          if (type != this.type) {
            this.type = type;
            this.getFormValues(this.type != '' ? (this.title + '_' + this.type) : this.title);
          }
        }
      }
    })
  }

  ngOnInit(): void {
    if (this.control && this.control === 'rateDetailsComponentDSTVDigital') {
      this.title = 'rateDetailsComponentDSTVDigital';
    }
    this.getFormValues(this.type != '' ? (this.title + '_' + this.type) : this.title);
    this.form.statusChanges.subscribe(() => {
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
    if (changes && changes.id && this.visitStateArr.length > 0) {
      if (this.fields.length > 0) {
        this.updateFormValues();
      }
    }
  }

  updateFormValues() {
    if (this.id !== null && !this.visitStateArr[this.index]) {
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
      })
      this.visitStateArr[this.index] = true;
      setTimeout(() => {
        this.dataShare.setLoaderState({ loading: false });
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
    if (this.formSubscription) {
      return;
    }
    this.formSubscription = this.service.getFormGroupConfiguration(formGroup).subscribe(result => {
      if (Array.isArray(result.results)) {
        this.loadForm(result.results);
        this.formSubscription.unsubscribe();
      }
    });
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
    const lead = JSON.parse(localStorage.getItem('lineItem'))['lead'];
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
    // Set visited state 
    this.wizardService.setEditModesTabVisited(this.visitStateArr);

    let values = this.form.getRawValue();

    // Get the initial object, append new values, and set it back to local storage.
    let currentVal = JSON.parse(localStorage.getItem('lineItem'));
    let newVal = { ...currentVal, ...values, rateCardJourney: this.selectedRateCardJourney }

    localStorage.setItem('lineItem', JSON.stringify(newVal));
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

    if (localStorage.getItem('lineItem')) {
      let values = JSON.parse(localStorage.getItem('lineItem'));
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
      this.dataShare.setLoaderState({ loading: false });
      this.formLoaded = true;
    }, 1200);
    this.setFormValues();
  }

  ngOnDestroy() {
    this.rightClickSubscription.unsubscribe();
    this.rateCardSubscription.unsubscribe();
    this.formSubscription.unsubscribe();
  }
}
