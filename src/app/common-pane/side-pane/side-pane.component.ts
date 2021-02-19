import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { OrderingState, SnackBarMessage } from '../_models/common-pane.models';


@Component({
  selector: 'app-side-pane',
  templateUrl: './side-pane.component.html',
  styleUrls: ['./side-pane.component.scss']
})
export class SidePaneComponent implements OnInit, OnChanges {
  @Output() public closed = new EventEmitter<boolean>();
  @Input() formName: string;
  @Input() id: number;
  title: string = "";
  subTitle;
  initialLoad = false;
  loader = false;
  isFormReset = false;
  formSubmitUrl: string;

  fields: any[] = [];
  form: FormGroup;
  isSave = false;
  isUpdate = false;
  addMore: string = "";
  successSnackbarMessage?: SnackBarMessage;
  errorSnackbarMessage?: SnackBarMessage;
  isSavePressed: boolean;
  previousValues: {} = {};
  currentValues: {} = {};
  disabled = false;
  // addButtonToggle: boolean;

  formFieldOrderingState: OrderingState[] = [];

  constructor(private dataShare: DataShareService,
    private router: Router,
    private fieldCS: FieldControlService,
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private snackbarService: SnackbarService) { }

  // Initialize an empty form and global add button toggle listner
  ngOnInit() {
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.formName && changes.formName.currentValue) {
      this.initialLoad = false;
      this.loader = false;
      this.formName = changes.formName.currentValue;
      this.getFormConfigurations(this.formName);
    }
    if (changes.id && changes.id.currentValue) {
      this.id = changes.id.currentValue;
    }
  }

  ngAfterViewChecked() {
    if (this.form && this.form.controls && this.form.controls['advertiser']) {
      this.form.controls['advertiser'].valueChanges.subscribe(res => {
        const brandFeild = this.fields.filter(el => el.key === 'brand')[0];
        if (res) {
          this.form.controls['brand'].setValue('');
          if (!brandFeild.url.includes(res.id)) {
            if (brandFeild.url.includes('advertiser=')) {
              brandFeild.url = brandFeild.url.slice(0, brandFeild.url.indexOf('advertiser=')) + '&advertiser=' + res.id + '&';
            } else {
              brandFeild.url = brandFeild.url.slice(0, brandFeild.url.length - 1) + '&advertiser=' + res.id + '&';
            }
          } else {
            let prevId = brandFeild.url.slice(brandFeild.url.indexOf('advertiser=') + 11);
            if (brandFeild.url.includes('advertiser=') && Number(this.id) === Number(prevId.slice(0, prevId.length - 1))) {
              brandFeild.url = brandFeild.url.slice(0, brandFeild.url.indexOf('advertiser=')) + '&advertiser=' + res.id + '&';
            }
          }
        } else {
          if (brandFeild.url.includes('advertiser=')) {
            this.form.controls['brand'].setValue('');
            brandFeild.url = brandFeild.url.slice(0, brandFeild.url.indexOf('advertiser='));
          }
        }
      });
    }
  }

  getFormConfigurations(formName): void {
    this.api.getFormGroupConfiguration(formName).subscribe((result) => {
      this.loadForm(result.results);
      this.setFormOrderingState(result.results);
    });
  }

  loadForm(formData) {
    formData.forEach(fields => {
      if (!this.initialLoad) {
        this.initialLoad = true;
        if (this.id === undefined || this.id === null) {
          this.loader = true;
        }
        this.title = fields.title;
      }
      if (fields.isMainForm) {
        this.formSubmitUrl = fields.url;
        this.isSave = fields.isSave;
        this.isUpdate = fields.isUpdate;
        this.successSnackbarMessage = fields.success_snackbar;
        this.errorSnackbarMessage = fields.error_snackbar;
      }
      if (fields.showAddMore) {
        this.addMore = fields.showAddMore;
      }
      this.fields = this.fieldCS.toExistingFormFieldObjects(this.fields, fields['fields']);
      this.fields = this.fieldCS.setDisabledOnUpdate(this.fields, this.id ? true : false);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
      this.getEditData();
    });
    this.dynamicValueChangeListener(formData);
  }

  getEditData() {
    let dynamicFieldsKey = [];
    if (this.formSubmitUrl && this.id && !this.isFormReset) {
      let keys = this.fieldCS.getMetaKeys(this.fields).concat(this.fields.map(el => el.key));
      for (let i = 0; i < keys.length; i++) {
        if (this.previousValues.hasOwnProperty(keys[i])) {
          dynamicFieldsKey.push(keys[i]);
          delete keys[i];
        }
      }
      keys = keys.filter(el => !(el in dynamicFieldsKey));
      const params = {
        "fields": keys.join(","),
        "depth": 1
      };
      this.loader = false;
      this.api.getBaseURL(this.formSubmitUrl.concat(this.id.toString(), "/?", this.api.toQueryParams(params))).subscribe(result => {
        result = this.updateDynamicFieldsToNewValues(dynamicFieldsKey, result);
        let formFields = this.fieldCS.populateValuesToFormFields(this.fields, result);
        this.fields = this.fieldCS.toFormFieldObjects(formFields);
        this.fieldCS.setValueToFormControl(this.form, this.fields, result);
        let indexOfCheckField = this.fields.findIndex(el => el.metaData.checkForExistingValue);
        if (indexOfCheckField > -1) {
          this.fields[indexOfCheckField].metaData['editValue'] = this.fields[indexOfCheckField].value;
        }
        setTimeout(() => {
          this.loader = true;
        }, 1200);
      });
    }
  }

  updateDynamicFieldsToNewValues(dynamicFieldsKey, results) {
    dynamicFieldsKey.forEach(element => {
      if (this.currentValues.hasOwnProperty(element) && results.hasOwnProperty(element)) {
        results[element] = this.currentValues[element];
      } else if (this.currentValues.hasOwnProperty(element)) {
        Object.assign(results, { [element]: this.currentValues[element] });
      }
    });
    return results;
  }

  setFormOrderingState(formData) {
    let maxFormNumber = 0, maxOrderingNumber = 0;
    if (this.formFieldOrderingState.length > 0) {
      maxFormNumber = Math.max.apply(null, this.formFieldOrderingState.map(el => el.formOrder));
      maxOrderingNumber = Math.max.apply(null, this.formFieldOrderingState.map(el => el.orderingNumber));
    }
    formData.forEach(fields => {
      fields['fields'].forEach(field => {
        maxOrderingNumber += 1;
        const t: OrderingState = {
          key: field['key'],
          formOrder: maxFormNumber + 1,
          orderingNumber: maxOrderingNumber
        }
        this.formFieldOrderingState.push(t);
      });
    });
  }

  deleteFormOrderingStateUsingFormOrder(formOrder) {
    this.formFieldOrderingState = this.formFieldOrderingState.filter(el => el.formOrder <= formOrder);
  }

  dynamicValueChangeListener(formData) {
    formData.forEach(fields => {
      fields['fields'].forEach(field => {
        if (field['isDynamic']) {
          this.form.controls[field['key']].valueChanges.subscribe(value => {
            Object.assign(this.currentValues, { [field['key']]: value });
            if (value && !this.checkIsPreviousSame(field['key'], value)) {
              const currentLevel = this.formFieldOrderingState.filter(el => el.key === field['key']);
              if (currentLevel.length > 0) {
                const keys = this.formFieldOrderingState.filter(el => el.formOrder !== currentLevel[0].formOrder).map(el => el.key);
                this.deleteFormOrderingStateUsingFormOrder(currentLevel[0].formOrder);
                this.form = this.fieldCS.removeExistingFormControlUsingKey(this.form, keys);
                this.fields = this.fieldCS.removeExistingFormObjectsUsingKey(this.fields, keys);
              }
              this.addMore = "";
              const additionalFormName = field['key'].toString().concat('_', value['name'].toString());
              this.getFormConfigurations(additionalFormName);
            }
          });
        }
      });
    });
  }


  checkIsPreviousSame(key, value) {
    if (this.previousValues && this.previousValues.hasOwnProperty(key)) {
      if (this.previousValues[key] === value['id']) {
        return true;
      } else {
        this.previousValues[key] = value['id'];
        return false;
      }
    }
    Object.assign(this.previousValues, { [key]: value['id'] });
    return false;
  }

  closeNav() {
    this.closed.emit(true);
    if (this.id) {
      this.dataShare.toggleEditPaneState({ 'isOpened': false, 'activeURL': this.router.url });
    } else {
      this.dataShare.toggleAddState({ 'isOpened': false, 'activeURL': this.router.url });
    }
  }

  reset() {
    this.form = this.fieldCS.toFormGroup([]);
    this.fields = [];
    this.isFormReset = true;
    this.formFieldOrderingState = [];
    this.previousValues = {};
    this.getFormConfigurations(this.formName);
  }

  onSubmit() {
    if (this.form.valid) {
      this.disabled = true;
      const values = this.fieldCS.toValues(this.fields, this.form.value);
      let patchData = new FormData();
      Object.keys(values).forEach(element => {
        if (values[element]) {
          patchData.append(element, values[element]);
        }
      });
      if (this.id) {

        this.api.putFormDataBaseURL(this.formSubmitUrl, this.id, patchData).subscribe((result) => {
          this.showSnackBar(this.successSnackbarMessage);
          // if (this.isSavePressed) {
          this.dataShare.toggleReloadDatatable(true);
          // }
          this.closeNav();
          this.reset();
          this.disabled = false;
          this.cdr.detectChanges();
        }, (error) => {
          this.disabled = false;
          this.showSnackBar(this.errorSnackbarMessage);
        });
      } else {
        this.api.postFormDataBaseURL(this.formSubmitUrl, patchData).subscribe((result) => {
          this.showSnackBar(this.successSnackbarMessage);
          if (this.isSavePressed) {
            this.dataShare.toggleReloadDatatable(true);
            this.closeNav();
          }
          this.reset();
          this.disabled = false;
          this.cdr.detectChanges();
        }, (error) => {
          this.disabled = false;
          this.showSnackBar(this.errorSnackbarMessage);
        });
      }
    }
  }

  showSnackBar(message: SnackBarMessage) {
    this.snackbarService.add({
      iconClass: message.icon_class,
      msg: message.message,
      timeout: message.time_out,
      action: [{
        text: "Close",
        onClick: (snack) => {
          this.snackbarService.remove(snack);
        }
      }]
    });
  }
}
