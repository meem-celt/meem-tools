import { Component, OnInit, Output, EventEmitter, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { UntypedFormGroup } from '@angular/forms';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { format, startOfWeek } from 'date-fns/esm';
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
  form: UntypedFormGroup;
  drilldownSub;
  initialLoad = false;
  isReset = false;

  @Output() public displayDataChange = new EventEmitter<any>();

  constructor(
    private service: ApiService,
    private cdr: ChangeDetectorRef,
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
          this.formFields.forEach(field => {
            if (field.key === 'ticket_creation_date__range') {
              let value = format(startOfWeek(new Date()), 'yyyy-MM-dd') + ',' + format((new Date()), 'yyyy-MM-dd');
              this.form.controls[field.key].setValue(value);
            } else {
              if (field.metaData && field.metaData.defaultValue) {
                this.form.controls[field.key].setValue([field.metaData.defaultValue]);
              }
            }
          })
        });
        this.initialLoad = true;
        // submit data on first load by default
        if (this.formFields) {
          this.onSubmit();
        }
      });
    }
  }

  resetFieldsToDefault() {
    this.isReset = true;
    this.formFields.forEach(el => {
      if (el.key !== 'ticket_creation_date__range') {
        if (el.metaData && el.metaData.resetToDefaultValue) {
          if (JSON.stringify(this.form.controls[el.key].value) !== JSON.stringify(el.metaData.resetToDefaultValue)) {
            this.form.controls[el.key].setValue([el.metaData.resetToDefaultValue]);
          }
        }           
      }
      let value = format(startOfWeek(new Date()), 'yyyy-MM-dd') + ',' + format((new Date()), 'yyyy-MM-dd');
      this.form.controls['ticket_creation_date__range'].setValue(value);
    });

    setTimeout(() => {
      this.form.markAsUntouched();
      this.onSubmit();
      this.cdr.detectChanges();
      this.isReset = false;
    }, 500);
  }

  onSubmit() {
    let submissionData = {};
    this.formFields.forEach(field => {
      if (field.key === 'ticket_creation_date__range') {
        submissionData[field.key] = this.form.controls[field.key].value;
      } else {
        submissionData[field.key] = [];
        this.form.controls[field.key].value.forEach(el => {if (el.id !== 0) submissionData[field.key].push(el.id) });
        submissionData[field.key] = submissionData[field.key].join(',')
      }
    })
    this.displayDataChange.emit(submissionData);
  }

  submitDataOnReset() {
    this.onSubmit();
    this.isReset = false;
  }
}