import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import _ from "lodash";
import { combineLatest, debounceTime, lastValueFrom, Subscription } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'wizard-simple-bulk-operation',
  templateUrl: './simple-bulk-operation.component.html',
  styleUrls: ['./simple-bulk-operation.component.scss']
})
export class SimpleBulkOperationComponent implements OnChanges {
  @Output() valueUpdated = new EventEmitter<boolean>();
  @Output() isFormValid = new EventEmitter<boolean>();
  @Output() outputFormListener = new EventEmitter<boolean>();
  @Input() id: number;
  @Input() submit: number;
  @Input() submitWithoutErrorField: number;
  @Input() sessionStorageUpdate: number;
  @Input() loaderPosition: number;
  @Input() summary: boolean;
  @Input() reset: number;
  @Input() tabConfig: any;
  @Input() externalData: any;
  formName: string = 'bulkLineItemForMediaPlan';
  formConfiguration: any;
  changeListnerSubscriberForText: Subscription;
  secondFormGroup: FormGroup;
  arrayFormField = [];


  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService) {
      this.setArrayFormGroup("bulkLineItemForMediaPlan_lineitems");

  }


  ngOnChanges(changes: SimpleChanges): void {
    if (changes.externalData) {
      this.loadExternalData();
    }
  }

  loadExternalData() {
    setTimeout(() => {
      if (this.secondFormGroup) {
        const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
        formArray.clear();
        this.addFgToFormArray(this.externalData);
      } else {
        this.loadExternalData();
      }
    }, 250);
  }

  outputFormGroupParent(event: FormGroup) {
    const lookUpKeys = ['lead'];
    let lookUpkeysChangeListner = {};
    lookUpKeys.forEach((field: string) => {
      if (field && event?.controls?.[field]) {
        lookUpkeysChangeListner[field] = event.controls[field].valueChanges;
      }
    });
    this.changeListnerSubscriberForText = combineLatest(lookUpkeysChangeListner)
      .pipe(debounceTime(500))
      .subscribe(change => {
        this.dataShare.setLoaderState({ loading: true });
        this.getSecondaryData(change);
      });
  }

  getSecondaryData(params) {
    const url = 'core/lineItem/?fields=id,rate&noPagination=true&';
    let getParams = {};
    Object.keys(params).forEach(key => {
      getParams[key] = this.fieldCS.getProcessedData(params[key]);
    });
    this.secondFormGroup.reset();
    lastValueFrom(this.api.getBaseURL(url + this.api.toQueryParams(getParams))).then(result => {
      this.addValues(result);
      this.dataShare.setLoaderState({ loading: false });
    }).catch(error => {
      this.dataShare.setLoaderState({ loading: false });
      console.log(error)
    });
  }

  outputFormGroup(formGroup) {
    this.secondFormGroup = formGroup;
    this.outputFormListener.emit(formGroup);
  }

  addValues(values) {
    if (this.secondFormGroup && this.secondFormGroup.get(this.arrayField)) {
      const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
      formArray.clear();
      for (let i = 0; i < values.length; i++) {
        this.addFgToFormArray(values[i]);
      }
    }
  }

  addFgToFormArray(value) {
    const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
    let fields = _.cloneDeep(this.arrayFormField);
    this.fieldCS.populateValuesToFormFields(fields, value);
    let fg: FormGroup = this.fieldCS.toFormGroup(fields)
    formArray.push(fg);
  }

  setArrayFormGroup(formName) {
    this.api.getFormGroupConfiguration(formName).subscribe((result: any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
        this.arrayFormField = this.fieldCS.toExistingFormFieldObjects(this.arrayFormField, result['results'][0]['fields']);
      }
    });
  }


  submitForm(event: any) {
    console.log(event)
    if (event) {
    }
  }


  saveProcessedData(event: any) {
    console.log(event)

    if (event) {
    }
    setTimeout(() => {
      this.valueUpdated.emit(true);
    }, 200);
  }

  get arrayField() {
    return "lineitems";
  }
}
