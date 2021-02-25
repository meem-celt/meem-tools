import { Component, OnInit, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { FormGroup } from '@angular/forms';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-tickets-filters',
  templateUrl: './tickets-filters.component.html',
  styleUrls: ['./tickets-filters.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class TicketsFiltersComponent implements OnInit {
  form_name = 'ticketsFilters';
  formFields: any[];
  form: FormGroup;
  drilldownSub;
  initialLoad = false;
  isReset = false;

  @Output() public displayDataChange = new EventEmitter<any>();

  constructor(
    private service: ApiService,
    private dataShare: DataShareService,
    private fieldCS: FieldControlService,) {
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnInit(): void {
    this.getTickets();
  }

  getTickets() {
    this.form = this.fieldCS.toFormGroup([]);
    if (!this.initialLoad) {
      this.service.getFormGroupConfiguration(this.form_name).subscribe(result => {
        result.results.forEach((formConfig) => {
          let config = formConfig;
          this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
          this.form = this.fieldCS.toExistingGroup(this.form, this.formFields);
          this.initialLoad = true;
        });
        // submit data on first load by default
        if (this.formFields) {
          this.onSubmit();
        }
      });
    }
  }

  resetFieldsToDefault() {
    this.isReset = true;
    this.form.reset();
    this.onSubmit();
    this.isReset = false;
  }

  setOrgIdFormControl(res, key) {
    if (res.results.length > 0 && res.results[0] && res.results[0].hasOwnProperty('id')) {
      this.form.controls[key].setValue(res.results[0]);
    } else {
      this.form.controls[key].setValue('');
    }
  }

  onSubmit() {
    let submissionData = {};
    this.displayDataChange.emit(submissionData);
  }

  submitDataOnReset() {
    this.onSubmit();
    this.isReset = false;
  }
}