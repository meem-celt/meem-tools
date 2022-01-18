import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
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
export class BasicSimulationComponent implements OnInit, OnChanges {
  @Input() buttonConfig;
  form_name = 'createInventorySimulation';
  formName = 'createInventorySimulation';
  pageName = 'createInventorySimulation';
  filterTitle = 'Direct';
  formFields: any[];
  form: FormGroup;
  drilldownSub;
  initialLoad = false;
  isReset = false;
  programmaticPartners = [];
  params: any;
  formConfig: any;
  wizardData;
  wizardTitle;
  wizardTabs;
  activeWizardTab;
  activeTab;
  targetingType;
  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private service: ApiService,
    private fieldCS: FieldControlService) {
      this.form = this.fieldCS.toFormGroup([]);
     }

  ngOnInit(): void { }

   ngOnChanges(changes: SimpleChanges) {
      if(changes && changes.buttonConfig && changes.buttonConfig.currentValue !== undefined) {
        console.log(changes.buttonConfig.currentValue)
        this.pageName = changes.buttonConfig.currentValue['formName'];
        this.getFormData();
      }
   }

  getFormData() {
    this.form = this.fieldCS.toFormGroup([]);
    if (!this.initialLoad) {
      this.initialLoad = true;
      this.service.getTabConfiguration(this.pageName).subscribe(result => {
        if (Array.isArray(result) && result.length > 0) {
          this.initialLoad = true;
          this.wizardData = result[0];
          this.wizardTitle = result[0]['title'];
          this.wizardTabs = result[0].tab;
          this.activeWizardTab = this.wizardTabs[0];
          this.activeTab = this.wizardTabs[0].name;
          this.targetingType = result[0]['meta'] && result[0]['meta']['type'] ? result[0]['meta']['type'] : ''
        }
      });
      // this.service.getFormGroupConfiguration(this.form_name).subscribe(result => {
      //   result.results.forEach((formConfig) => {
      //     this.formConfig = formConfig;
      //     if(this.formConfig.meta && this.formConfig.meta.hasOwnProperty('request_params')){
      //       this.params = this.formConfig.meta.request_params;
      //     }
      //     this.formFields = this.fieldCS.toFormFieldObjects(this.formConfig.fields);
      //     this.form = this.fieldCS.toExistingGroup(this.form, this.formFields);
      //     this.initialLoad = true;
      //   });
      //   // submit data on first load by default
      //   if (this.formFields) {
      //   //  this.onSubmit();
      //   }
      // });
    }
  }

  switchBetweenTabs(tab,i) {
    if(tab) {
      this.activeTab = tab.name;
      this.wizardTitle = tab['title'];
      this.wizardTabs = tab;
      this.activeWizardTab = tab;
      this.targetingType = tab['meta'] && tab['meta']['type'] ? tab['meta']['type'] : ''
    }
  }

  resetFieldsToDefault() {

  }

  onSubmit() {

  }

}
