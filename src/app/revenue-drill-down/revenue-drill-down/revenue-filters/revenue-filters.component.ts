import { Component, OnInit, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { format, startOfMonth, endOfMonth } from 'date-fns';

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
  isReset = false;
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
          if(el.key === 'org') {
            this.service.getCurrentUserInfo().subscribe(res => {
              this.form.controls[el.key].setValue(res);
              this.initialLoad = true;
            },err => {
             if(err) {
               this.service.getJuniorInfo().subscribe(res => {
                  if(res && res.results) {
                     this.setOrgIdFormControl(res,el.key);
                     this.initialLoad = true;
                  }
               }, error => {
                this.form.controls[el.key].setValue('');
                this.initialLoad = true;
               });
             }
            });
          }
        }); 
      });
      // submit data on first load by default
      if(this.formFields) {
        this.onSubmit();
      } 
    });
  }

  resetFieldsToDefault() {
    this.isReset = true;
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
    let value = format(startOfMonth(new Date()), 'yyyy-MM-dd') + ',' +format(endOfMonth(new Date()), 'yyyy-MM-dd'); 
    this.form.controls['monthSelection'].setValue(value);
    this.service.getCurrentUserInfo().subscribe(res => {
      if (this.form.controls['org'].value.id !== res.id) {
        this.form.controls['org'].setValue(res);
        this.submitDataOnReset();
      }
    }, err => {
      if (err) {
        this.service.getJuniorInfo().subscribe(res => {
          if (res && res.results) {
            this.setOrgIdFormControl(res,'org');
            this.submitDataOnReset();
          }
        }, error => {
          this.form.controls['org'].setValue('');
          this.submitDataOnReset();
        });
      }
    });
  }
 
  onSubmit() {
    let submissionData = {

    };
    if (this.formFields) {
      this.formFields.forEach(field => {
        if (field.key === 'drilldownDimension') {
          if (this.form.controls[field.key].value) {
            submissionData['dimension_id'] = this.form.controls[field.key].value.id;
          }
        }
        if (field.key === 'salesRegion') {
          if (this.form.controls[field.key].value) {
            let data = [];
            this.form.controls[field.key].value.map(el => { data.push((el.id).toString()); });
            submissionData['regionIds'] = data;
          }
        }
        if (field.key === 'org') {
          if (this.form.controls[field.key].value) {
            submissionData['orgId'] = this.form.controls[field.key].value.id;
          }
        }
        if (field.key === 'monthSelection') {
          if (this.form.controls[field.key].value) {
            submissionData['startDate'] = this.form.controls[field.key].value.split(',')[0];
            submissionData['endDate'] = this.form.controls[field.key].value.split(',')[1];
          } else {
            submissionData['startDate'] = format(startOfMonth(new Date()), 'yyyy-MM-dd');
            submissionData['endDate'] = format(endOfMonth(new Date()), 'yyyy-MM-dd')
          }
        }
      });
      this.displayDataChange.emit(submissionData);
    }
  }

  setOrgIdFormControl(res,key) {
    if (res.results.length > 0 && res.results[0] && res.results[0].hasOwnProperty('id')) {
      this.form.controls[key].setValue(res.results[0]);
    } else {
      this.form.controls[key].setValue('');
    }
  }

  submitDataOnReset() {
    this.onSubmit();
    this.isReset = false;
  }
}