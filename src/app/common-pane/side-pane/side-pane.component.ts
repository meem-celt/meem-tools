import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { OrderingState } from '../_models/common-pane.models';


@Component({
  selector: 'app-side-pane',
  templateUrl: './side-pane.component.html',
  styleUrls: ['./side-pane.component.scss']
})
export class SidePaneComponent implements OnInit, OnChanges {
  @Input() formName: string;
  @Input() title: string = "";
  @Input() subTitle;

  requiredFields: any[] = [];
  optionalFields: any[];

  form: FormGroup;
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

  loadForm(formData) {
    formData.forEach(fields => {
      this.requiredFields = this.fieldCS.toExistignFormFieldObjects(this.requiredFields, fields['fields']);
      this.form = this.fieldCS.toExistingGroup(this.form, this.requiredFields);
      this.form.updateValueAndValidity();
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
    this.formFieldOrderingState = this.formFieldOrderingState.filter(el => el.formOrder !== formOrder);
  }

  dynamicValueChangeListener(formData) {
    formData.forEach(fields => {
      fields['fields'].forEach(field => {
        if (field['isDynamic']) {
          this.form.controls[field['key']].valueChanges.subscribe(value => {
            if (value) {
              const currentLevel = this.formFieldOrderingState.filter(el => el.key === field['key']);
              if (currentLevel.length > 0) {
                const keys = this.formFieldOrderingState.filter(el => el.formOrder === currentLevel[0].formOrder + 1).map(el => el.key);
                this.deleteFormOrderingStateUsingFormOrder(currentLevel[0].formOrder + 1);
                this.form = this.fieldCS.removeExistingFormControlUsingKey(this.form, keys);
                this.requiredFields = this.fieldCS.removeExistingFormObjectsUsingKey(this.requiredFields, keys);
                this.form.updateValueAndValidity();
              }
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
    this.requiredFields = [];
    this.getFormConfigurations(this.formName);
  }

  onSubmit() {
    console.log(this.form)

    // if(this.form.valid){
    //   this.api.postLead(data).subscribe(result => {
    //     // add snackbar with success and failure
    //     // console.log(result);
    //     // this.leadUpdated.emit(true);
    //     this.snackbarService.add({
    //       iconClass: 'icon-approved',
    //       msg: 'Lead created successfully',
    //       action: [{
    //         text: 'close'
    //       }],
    //       timeout: 5000
    //     });
    //     this.form.reset();
    //     this.dataShare.toggleReloadDatatable(true);
    //     this.closeNav();
    //     this.cdr.detectChanges();
    //   });
    // }
  }
}
