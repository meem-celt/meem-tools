import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import _ from "lodash";
import { combineLatest, debounceTime, lastValueFrom, Observable, Subscription } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'wizard-simple-bulk-operation',
  templateUrl: './simple-bulk-operation.component.html',
  styleUrls: ['./simple-bulk-operation.component.scss']
})
export class SimpleBulkOperationComponent {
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
  arrayFormGroup: FormGroup;


  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService) {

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
    console.log(getParams);
    lastValueFrom(this.api.getBaseURL(url + this.api.toQueryParams(getParams))).then(result => {
      console.log(result);
      this.addValues(result);
      this.dataShare.setLoaderState({ loading: false });
    }).catch(error => {
      this.dataShare.setLoaderState({ loading: false });
      console.log(error)
    });
  }

  outputFormGroup(formGroup) {
    this.secondFormGroup = formGroup;
    setTimeout(() => {
      if (formGroup.controls[this.arrayField].value.length == 1) {
        const fg = formGroup.controls[this.arrayField] as FormArray;
        this.arrayFormGroup = _.cloneDeep(fg.controls[0] as FormGroup);
      }
    }, 250);
    this.outputFormListener.emit(formGroup);
  }

  addValues(values) {
    if (this.secondFormGroup && this.secondFormGroup.get(this.arrayField)) {
      const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
      // formArray.setValue([]);
      for (let i = 0; i < values.length; i++) {
        let fg: FormGroup = _.cloneDeep(this.arrayFormGroup);
        Object.keys(values[i]).forEach(key => {
          if (fg.get(key)) {
            fg.controls[key].setValue(values[i][key]);
          } else {
            fg.controls[key].setValue(null);
          }
          fg.setErrors({});
        });
        console.log(values[i], this.arrayFormGroup)
        formArray.push(fg);
      }
      console.log(formArray.value, formArray)
    }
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
