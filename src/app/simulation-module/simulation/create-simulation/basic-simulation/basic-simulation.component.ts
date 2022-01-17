import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Route } from '@angular/router';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-basic-simulation',
  templateUrl: './basic-simulation.component.html',
  styleUrls: ['./basic-simulation.component.scss']
})
export class BasicSimulationComponent implements OnInit {
  form_name = 'Revenue Drill-Down';
  filterTitle = 'Direct';
  formFields: any[];
  form: FormGroup;
  drilldownSub;
  initialLoad = false;
  isReset = false;
  programmaticPartners = [];
  params: any;
  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private service: ApiService,
    private fieldCS: FieldControlService) {
      this.form = this.fieldCS.toFormGroup([]);
     }

  ngOnInit(): void {
    this.getFormData()
;  }

  getFormData() {
    this.form = this.fieldCS.toFormGroup([]);
    if (!this.initialLoad) {
      this.service.getFormGroupConfiguration(this.form_name).subscribe(result => {
        result.results.forEach((formConfig) => {
          let config = formConfig;
          if(config.meta && config.meta.hasOwnProperty('request_params')){
            this.params = config.meta.request_params;
          }
          this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
          this.form = this.fieldCS.toExistingGroup(this.form, this.formFields);
        });
        // submit data on first load by default
        if (this.formFields) {
        //  this.onSubmit();
        }
      });
    }
  }

  resetFieldsToDefault() {

  }

}
