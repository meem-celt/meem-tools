import { Component, OnInit, Output, EventEmitter } from '@angular/core';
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
    }, 500);
  }

  getReport() {
    this.service.getFormGroupConfiguration(this.form_name).subscribe(result => {
      result.results.forEach((formConfig,index) => {
        const config = formConfig;
        this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
        this.form = this.fieldCS.toExistingGroup(this.form, this.formFields);
        this.form.controls['drilldownDimension'].setValue({"id": 1,"name": "Sales Person","type": "DEVICE"});
        this.form.controls['salesRegion'].setValue([{
          "id": 5,
          "name": "India",
          "salesRegionCode": null,
          "isActive": true,
          "group": null
      }]); 
      });
    });
  }

  resetFieldsToDefault() {
     const event = [new Date(new Date().getFullYear(), new Date().getMonth(), 1), new Date()];
     this.form.controls['monthSelection'].setValue(new Date(event[0].getTime() - event[0].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0] + "," + new Date(endOfMonth(event[1]).getTime() - endOfMonth(event[1]).getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0]);
  //    this.form.controls['drilldownDimension'].setValue({"id": 1,"name": "Sales Person","type": "DEVICE"});
  //    this.form.controls['salesRegion'].setValue([{
  //      "id": 5,
  //      "name": "India",
  //      "salesRegionCode": null,
  //      "isActive": true,
  //      "group": null
  //  }]); 
   this.service.getCurrentUserInfo().subscribe(res => {
    this.form.controls['org'].setValue(res);
    this.form.patchValue({
      drilldownDimension: {"id": 1,"name": "Sales Person","type": "DEVICE"},
      salesRegion: [{
        "id": 5,
        "name": "India",
        "salesRegionCode": null,
        "isActive": true,
        "group": null
    }],
      org: res,
    })
  });

  console.log(this.form)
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
        }   
      }
    });
    this.displayDataChange.emit(submissionData);
  }
}