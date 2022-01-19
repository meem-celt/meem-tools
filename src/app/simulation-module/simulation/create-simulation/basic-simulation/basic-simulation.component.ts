import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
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
  @Input() simulationTargetingData;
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
  targetingData = {};
  submit = false;
  isFormValid = false;
  @Output() public getActiveFormTab = new EventEmitter<{}>();
  @Output() public targetingInfo = new EventEmitter<{}>();
  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private service: ApiService,
    private fieldCS: FieldControlService) {
      this.form = this.fieldCS.toFormGroup([]);
     }

  ngOnInit(): void { }

   ngOnChanges(changes: SimpleChanges) {
     console.log(changes)
      if(changes && changes.buttonConfig && changes.buttonConfig.currentValue !== undefined) {
        this.pageName = changes.buttonConfig.currentValue['formName'];
        this.getFormData();
      }
   }

  getFormData() {
    this.form = this.fieldCS.toFormGroup([]);
    if (!this.initialLoad) {
      this.service.getTabConfiguration(this.pageName).subscribe(result => {
        if (Array.isArray(result) && result.length > 0) {
          this.initialLoad = true;
          this.wizardData = result;
          this.wizardTitle = result[0]['title'];
          this.wizardTabs = result[0].tab;
          this.switchBetweenTabs(this.wizardTabs[0],0);
        }
      });
    }
  }

  switchBetweenTabs(tab,i) {
    if(tab) {
      this.activeWizardTab = this.wizardTabs[i];
      this.activeTab = this.wizardTabs[i].name;
      this.targetingType = this.wizardData[0]['meta'] && this.wizardData[0]['meta']['type'] ? this.wizardData[0]['meta']['type'] : ''
      let data = {
        "server" : {"name":"DFP"}
      }
      sessionStorage.setItem("wizard", JSON.stringify(data));
      this.getActiveFormTab.emit(this.activeWizardTab);
      let targetingInfo = {
        'targetingType' : i === 1 ? this.targetingType : '',
        'targetingData' : i === 1 ? this.targetingData : '',
        'activeWizardTab' : i === 1 ? this.activeWizardTab : '',
        'isTargetingComponent' : i === 1 ? true : false
      }
      this.targetingInfo.emit(targetingInfo);
      this.initialLoad = true;
    }
  }

  saveProcessedData(data) {
       console.log(data)
  }

  submitForm(ev) {
    let x= {"type":"Inventory","adServer":"GAM","name":"name","lineItem":13738,"dateRange":"2022-01-01,2022-02-28","quantity":"13"}
    this.service.createSimulation(x).subscribe(res => {
         console.log(res);
    });
  }

  checkIfFormValid($event) {
    this.isFormValid = $event;
  }

  resetFieldsToDefault() {

  }

  onSubmit() {
     this.submit = true;
  }

  onTargetingLoad(ev) {

  }

}
