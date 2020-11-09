import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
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
  @Input() formName: string;
  title: string = "";
  subTitle;
  initialLoad = false;
  formSubmitUrl: string;

  fields: any[] = [];
  form: FormGroup;
  isSave = false;
  isUpdate = false;
  addMore: string = "";
  successSnackbarMessage?: SnackBarMessage;
  errorSnackbarMessage?: SnackBarMessage;
  isSavePressed: boolean;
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
      this.formName = changes.formName.currentValue;
      this.getFormConfigurations(this.formName);
    }
  }

  getFormConfigurations(formName): void {
    this.api.getFormGroupConfiguration(formName).subscribe((result) => {
      this.loadForm(result.results);
      this.setFormOrderingState(result.results);
    });
  }

  // getFormValues() {
  //   this.api.getLead('457')
  // }

  loadForm(formData) {
    formData.forEach(fields => {
      if(!this.initialLoad) {
        this.initialLoad = true;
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
      this.fields = this.fieldCS.toExistignFormFieldObjects(this.fields, fields['fields']);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
    });
    this.dynamicValueChangeListener(formData);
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
            if (value) {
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

  closeNav() {
    this.dataShare.toggleAddState({'isOpened': false, 'activeURL': this.router.url});
  }

  reset() {
    this.form = this.fieldCS.toFormGroup([]);
    this.fields = [];
    this.formFieldOrderingState = [];
    this.getFormConfigurations(this.formName);
  }

  onSubmit() {
    // console.log(this.form);
    if (this.form.valid) {
      const values = this.fieldCS.toValues(this.fields, this.form.value);
      this.api.postBaseURL(this.formSubmitUrl, values).subscribe((result) => {
        this.snackbarService.add({
          iconClass: this.successSnackbarMessage.icon_class,
          msg: this.successSnackbarMessage.message,
          timeout: this.successSnackbarMessage.time_out,
          action: [{
            text: "Close",
            onClick: (snack) => {
              console.log(snack);
              // this.snackbarService.remove(snack.id);
            }
          }]
        });
        if (this.isSavePressed) {
          this.dataShare.toggleReloadDatatable(true);
          this.closeNav();
        }
        this.reset();
        this.cdr.detectChanges();
      }, (error) => {
        this.snackbarService.add({
          iconClass: this.errorSnackbarMessage.icon_class,
          msg: this.errorSnackbarMessage.message,
          timeout: this.errorSnackbarMessage.time_out,
          action: [{
            text: "Close",
            onClick: (snack) => {
              this.snackbarService.remove(snack);
            }
          }]
        });
      });
    }
  }
}
