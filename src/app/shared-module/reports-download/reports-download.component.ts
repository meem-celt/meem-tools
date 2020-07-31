import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from '../custom-forms/base-input-field';
import { FieldControlService } from '../custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { TypeheadDropdownField } from '../custom-forms/typehead-dropdown/typehead-dropdown-field';

@Component({
  selector: 'app-reports-download',
  templateUrl: './reports-download.component.html',
  styleUrls: ['./reports-download.component.scss']
})
export class ReportsDownloadComponent implements OnInit {
  @Output() public closePane = new EventEmitter<boolean>();
  reportTypeForm: FormGroup = this.fieldCS.toFormGroup([]);
  dropdownField: BaseInputField<any>[];

  reportFilterForm: FormGroup = this.fieldCS.toFormGroup([]);;
  reportFields: any[];



  constructor(private api: ApiService,
    private fieldCS: FieldControlService) {
      this.baseForm();
    }

  ngOnInit() {
    this.reportTypeForm.controls['reportType'].valueChanges.subscribe((value) => {
      this.reportFilterForm = this.fieldCS.toFormGroup([]);
      this.swtichReport(value.name);
    });
  }

  baseForm() {
    this.dropdownField = [
      new TypeheadDropdownField({
        key: 'reportType',
        showLabel: true,
        label: 'REPORT TYPE',
        url: 'cosmetix/pageReport/?fields=id,name&',
        placeHolder: 'Select Report'
      })
    ]; 
    this.reportTypeForm = this.fieldCS.toFormGroup(this.dropdownField);
  }

  swtichReport(name) {
    this.api.getFormGroupConfiguration(name).subscribe(result => {
      result.results.forEach(fieldConfig => {
        this.reportFields = this.fieldCS.toFormFieldObjects(fieldConfig.fields);
        this.reportFilterForm = this.fieldCS.toExistingGroup(this.reportFilterForm, this.reportFields);
      });
    });
  }

  close() {
    this.closePane.emit(false);
  }

  onSubmit() {
    console.log(this.reportFilterForm.value);
  }

}
