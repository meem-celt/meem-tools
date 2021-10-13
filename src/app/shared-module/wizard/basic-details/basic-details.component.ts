import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FieldControlService } from '../../../shared-module/custom-forms/_service/field-control.service';
import { WizardService } from '../_service/wizard.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-basic-details',
  templateUrl: './basic-details.component.html',
  styleUrls: ['./basic-details.component.scss']
})
export class BasicDetailsComponent implements OnInit {
  @Output() public setLeadType = new EventEmitter<string>();
  @Output() public formValid = new EventEmitter<boolean>();
  @Input() submitForm: boolean;
  @Input() id: number;
  @Input() index;
  @Input() control;

  fields: any[] = [];
  form: FormGroup;
  visitStateArr = [];
  loaded: boolean = false;
  localIndex = 0;
  formApi: any;
  title = 'basicDetailsComponent';
  rightClickSubscription: Subscription;
  formAPI: any;

  constructor(
    private fieldCS: FieldControlService,
    private wizardService: WizardService,
    private dataShare: DataShareService,
    private service: ApiService,
  ) {
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 40 });
    this.form = this.fieldCS.toFormGroup([]);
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

    this.wizardService.getEditModesTabsVisited().subscribe(result => {
      this.visitStateArr = result;
    })
  }

  ngOnChanges(changes) {
    if (changes && changes.id && this.visitStateArr.length > 0) {
      if (changes.id.currentValue !== null && !this.visitStateArr[this.index]) {
        this.service.getLineItem(changes.id.currentValue).subscribe(result => {
          this.loadFormData(result['id']);
        })
      }
    }
  }

  loadFormData(id) {
    if (this.formAPI) {
      this.service.getLineItem(id).subscribe(result => {
        let formFields = this.fieldCS.populateValuesToFormFields(this.fields, result);
        this.fields = this.fieldCS.toFormFieldObjects(formFields);
        this.fieldCS.setValueToFormControl(this.form, this.fields, result);
        this.fields = this.fieldCS.setDisabledOnUpdate(this.fields, true);
        this.visitStateArr[this.index] = true;
        this.form['isEditForm'] = true;
        setTimeout(() => {
          this.dataShare.setLoaderState({ loading: false });
          this.loaded = true;
        }, 2000);
      })
    } else {
      setTimeout(() => {
        this.loadFormData(id);
      }, 500);
    }
  }

  ngOnInit(): void {
    if (this.control && this.control === 'basicDetailsComponentDSTVDigital') {
      this.title = 'basicDetailsComponentDSTVDigital';
    }
    this.getFormValues(this.title);

    this.form.statusChanges.subscribe(() => {
      this.formValid.emit(this.form.valid);
    });

    this.form.statusChanges.subscribe(res => {
      if (this.form.errors && Object.keys(this.form.errors).length > 0) {
        this.formValid.emit(false);
      }
    });
  }

  getFormValues(formGroup) {
    this.formAPI = this.service.getFormGroupConfiguration(formGroup).subscribe(result => {
      if (Array.isArray(result.results)) {
        this.loadForm(result.results);
        this.form.controls['lead'].valueChanges.subscribe(res => {
          this.service.getLead('', { fields: 'is_programmatic', id: res.id }).toPromise().then(result => {
            if (result && result.results && result.results[0]) {
              if (result.results[0]['is_programmatic']) {
                this.setLeadType.emit('programmatic');
              } else {
                this.setLeadType.emit('direct');
              }
            }
          }, err => {
            this.setLeadType.emit('direct');
          });
        })
      }
    })
  }

  populateLeadValues(id) {
    const param = { 'fields': 'brand__name,brand__id', 'depth': 1 }
    this.service.getLead(id, param).subscribe(result => {
      if (this.form.controls['brand']) {
        this.form.controls['brand'].setValue(result.brand);
      }
    });
  }

  onSubmit() {
    // Set visited state 
    this.wizardService.setEditModesTabVisited(this.visitStateArr);

    let values = this.form.getRawValue();

    // Get the initial object, append new values, and set it back to local storage.
    let currentVal = JSON.parse(localStorage.getItem('lineItem'));
    let newVal = { ...currentVal, ...values }

    localStorage.setItem('lineItem', JSON.stringify(newVal));
  }

  loadForm(formData) {
    formData.forEach(fields => {
      this.fields = this.fieldCS.toExistingFormFieldObjects(this.fields, fields['fields']);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
    });
    let leadAPI: any;
    if (localStorage.getItem('leadId')) {
      const param = { 'fields': 'id,name,brand__id,brand__name', 'depth': 1 };
      this.service.getLead(localStorage.getItem('leadId'), param).subscribe(result => {
        if (result && result['brand']) {
          if (this.form.controls['lead']) {
            this.form.controls['lead'].setValue({ 'id': result.id, 'name': result.name });
          }
          if (this.form.controls['brand']) {
            this.form.controls['brand'].setValue({ 'id': result.brand.id, 'name': result.brand.name })
          }
        }
      });
    }
    // console.log(Object.assign({}, this.form))
    this.form.controls['lead'].valueChanges.subscribe(value => {
      if (value && value.hasOwnProperty('id')) {
        this.populateLeadValues(value['id']);
      }
    })

    if (localStorage.getItem('lineItem')) {
      let values = JSON.parse(localStorage.getItem('lineItem'));
      let valueKeys = Object.keys(values);

      this.fields.forEach(field => {
        const key = field.key;
        if (field.controlType === "datepickerRangeWithTimepicker") {
          const value = values[key].map(el => new Date(el));
          this.form.get(key).setValue(value);
        } else if (valueKeys.includes(key)) {
          this.form.get(key).setValue(values[key]);
        }
      });
    }
    setTimeout(() => {
      this.dataShare.setLoaderState({ loading: false });
      this.loaded = true;
    }, 2000);
  }

  ngOnDestroy() {
    this.rightClickSubscription.unsubscribe();
  }
}