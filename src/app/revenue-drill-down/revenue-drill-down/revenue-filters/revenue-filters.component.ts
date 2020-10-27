import { Component, OnInit, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { endOfMonth } from 'date-fns';

@Component({
  selector: 'app-revenue-filters',
  templateUrl: './revenue-filters.component.html',
  styleUrls: ['./revenue-filters.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenueFiltersComponent implements OnInit {
  form_name = 'Revenue Drill-Down;';
  formFields: any[];
  form: FormGroup;
  initialLoad = false;
  @Output() public displayDataChange = new EventEmitter<any>();
  constructor(private service: ApiService,
    private fieldCS: FieldControlService,) {
      this.form = this.fieldCS.toFormGroup([]);
     }

  ngOnInit(): void {
    this.getReport();
  }

  ngAfterViewInit() {
    setTimeout((res) => {
      this.initialLoad = true;
      this.onSubmit();
    }, 200);
  }

  getReport() {
    this.service.getFormGroupConfiguration(this.form_name).subscribe(result => {
      result.results.forEach((formConfig,index) => {
        const config = formConfig;
        this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
        this.form = this.fieldCS.toExistingGroup(this.form, this.formFields);
        this.formFields.forEach(el => {
          if(el.key !== 'monthSelection' && el.key !== 'org') {
            if(el.metaData && el.metaData.defaultValue) {
              this.form.controls[el.key].setValue(el.metaData.defaultValue);
            }
          }
        }); 
      });
    });
  }

  resetFieldsToDefault() {
    this.formFields.forEach(el => {
      if(el.key !== 'monthSelection' && el.key !== 'org') {
        if(el.metaData && el.metaData.resetToDefaultValue) {
          if (JSON.stringify(this.form.controls[el.key].value) !== JSON.stringify(el.metaData.resetToDefaultValue)) {
          this.form.controls[el.key].setValue(el.metaData.resetToDefaultValue);
          }
        } else{
          this.form.controls[el.key].reset();
        }
      }
    }); 
    const event = [new Date(new Date().getFullYear(), new Date().getMonth(), 1), new Date()];
    this.form.controls['monthSelection'].setValue(new Date(event[0].getTime() - event[0].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0] + "," + new Date(endOfMonth(event[1]).getTime() - endOfMonth(event[1]).getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0]);
    this.service.getCurrentUserInfo().subscribe(res => {
      if (this.form.controls['org'].value.id !== res.id) {
        this.form.controls['org'].setValue(res);
      }
    });
  }
 
  onSubmit() {
    let submissionData = {
      
    };
    this.formFields.forEach(field => {
      if(field.key === 'drilldownDimension') {
        if(this.form.controls[field.key].value) {
          submissionData['dimension_id'] = this.form.controls[field.key].value.id;
        }
      }
      if(field.key === 'salesRegion') {
        if(this.form.controls[field.key].value) {
          let data = [];
        this.form.controls[field.key].value.map(el => {data.push((el.id).toString());});
        submissionData['regionIds'] = data;
        }  
      }
      if(field.key === 'org') {
        if(this.form.controls[field.key].value) {
          submissionData['orgId'] = this.form.controls[field.key].value.id;
        }
      }
      if(field.key === 'monthSelection') {
        if(this.form.controls[field.key].value) {
          submissionData['startDate'] = this.form.controls[field.key].value.split(',')[0];
          submissionData['endDate'] = this.form.controls[field.key].value.split(',')[1];
        } else {
          const defaultmonthRange = [new Date(new Date().getFullYear(), new Date().getMonth(), 1), new Date()];
          const value = new Date(defaultmonthRange[0].getTime() - defaultmonthRange[0].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0] + "," + new Date(endOfMonth(defaultmonthRange[1]).getTime() - endOfMonth(defaultmonthRange[1]).getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
          submissionData['startDate'] = value.split(',')[0];
          submissionData['endDate'] = value.split(',')[1];
        }   
      }
    });
    
    if(Object.keys(submissionData).length === this.formFields.length){
      this.displayDataChange.emit(submissionData);
    }
  }
}