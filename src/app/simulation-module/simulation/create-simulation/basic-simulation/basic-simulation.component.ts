import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Route, Router } from '@angular/router';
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
  @Input() simulationTargetingWizardProcessed;
  @Input() simulationDetailsData;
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
  adServer = [];
  submit = false;
  isFormValid = false;
  isCreateEditSimulation = false;
  @Output() public getActiveFormTab = new EventEmitter<{}>();
  @Output() public targetingInfo = new EventEmitter<{}>();
  @Output() public submitTargeting = new EventEmitter<{}>();
  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private service: ApiService,
    private fieldCS: FieldControlService,
    private router: Router) {
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnInit(): void {
    const params = {}
    this.service.getAdServer(this.service.toQueryParams({ 'fields': 'id,name' })).subscribe(res => {
      if (res && res.results) {
        this.adServer = res.results;
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.buttonConfig && changes.buttonConfig.currentValue !== undefined) {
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
          this.switchBetweenTabs(this.wizardTabs[0], 0);
        }
      });
    }
  }

  switchBetweenTabs(tab, i) {
    setTimeout(res => {
      if (tab) {
        this.activeWizardTab = this.wizardTabs[i];
        this.activeTab = this.wizardTabs[i].name;
        let wizardProcessed = JSON.parse(sessionStorage.getItem("wizardProcessed"));
        let wizard = JSON.parse(sessionStorage.getItem("wizard"));
        wizard['server'] = { "name": "DFP" };
        wizardProcessed['server'] = "DFP";
        if(wizard && !wizard['targetingJSON'] && this.simulationTargetingData) {
          wizard['targetingJSON'] = this.simulationTargetingData;
          wizardProcessed['targetingJSON']  = this.simulationTargetingWizardProcessed;
        }
        sessionStorage.setItem("wizard", JSON.stringify(wizard));
        sessionStorage.setItem("wizardProcessed", JSON.stringify(wizardProcessed));
        this.simulationDetailsData = wizard;

        if (this.activeWizardTab && this.activeWizardTab.controlType && this.activeWizardTab.controlType === 'targetingComponent') { 
          this.targetingType = this.wizardData[0]['meta'] && this.wizardData[0]['meta']['type'] ? this.wizardData[0]['meta']['type'] : '';
        }
        let targetingInfo = {
          'targetingType': i === 1 ? this.targetingType : '',
          'activeWizardTab': i === 1 ? this.activeWizardTab : '',
          'isTargetingComponent': i === 1 ? true : false
        }
        this.targetingInfo.emit(targetingInfo);
        this.initialLoad = true;
        this.submit = false;
        this.getActiveFormTab.emit(this.activeWizardTab);
      }
    }, 1000);
  }

  saveProcessedData(data) {
    if (data) {
      if (this.isCreateEditSimulation) {
        if (data['dimension'] === 'Inventory') {
          data['goal'] = null;
        } else if (data['dimension'] === 'Goal') {
          data['lineItem'] = null
        }
        const forecastingDimension = [{ 'id': 1, 'name': 'Inventory' }, { 'id': 2, 'name': 'Goal' }, { 'id': 3, 'name': 'Custom' }];
        data['dimension'] = forecastingDimension.filter(el => el.name === data['dimension'])[0]['id'];
        if (this.adServer.filter(el => { el.name === data['dimension'] })[0]) {
          data['ad_server'] = this.adServer.filter(el => { el.name === data['dimension'] })[0]['id'];
        } else {
          if (data['ad_server'] === 'GAM') {
            data['ad_server'] = 1;
          }
        }

        if (data['startDate']) {
          data['date'] = data['startDate'].split(',')[0];
        }
        // this.service.setSimulationForcastTargeting({'targeting_dict' : {"custom_parameter_targeting":[],"frequencyCapping":[{"impressions":"2","time":"2","timeUnit":2}],"inventoryTargeting":{"allowedAdUnits":[3923]},"geoTargeting":{},"keyValueTargeting":[],"deviceCategoryTargeting":{},"devicecapability":{},"mobileDeviceTargeting":{},"dayPartTargeting":{"timeZone":"","dayParts":[]},"videoPositionTargeting":{"targetedPositions":[]}}}).subscribe(res => {
        //   console.log(res);
        // })
        this.service.createSimulation(data).subscribe(res => {
          this.isCreateEditSimulation = false;
          this.router.navigate(['/simulation']);
        }, err => {
          this.isCreateEditSimulation = false;
        });
      } else {
        sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
      }
    }
  }

  submitForm(ev) {
    if (ev) {
      sessionStorage.setItem("wizard", JSON.stringify(ev));
    }
  }

  checkIfFormValid($event) {
    this.isFormValid = $event;
  }

  resetFieldsToDefault() {

  }

  onSubmit() {
    this.submit = true;
    this.isCreateEditSimulation = true;
    this.submitTargeting.emit(true);
  }
  
  updateDataOnTabsSwitch(activeWizardTab) {
    if (activeWizardTab && activeWizardTab.controlType) {
      switch (activeWizardTab.controlType) {
        case ('targetingComponent'):
          this.submitTargeting.emit(true);
          return;
        default:
          this.submit = true;
          return;
      }
    }
  }
  
  onTargetingLoad(ev) {

  }

  ngOnDestroy() {

  }

}
