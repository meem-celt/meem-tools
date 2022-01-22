import { Component, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-create-simulation',
  templateUrl: './create-simulation.component.html',
  styleUrls: ['./create-simulation.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class CreateSimulationComponent implements OnInit {
  title = 'Create Simulation';
  activeFormTab;
  page = DatatableConfig.INVENTORY_SIMULATION_DATATABLE;
  datatableFilterParams = {};
  @Input() id: number;
  @Input() dimension: string;
  @Input() simulationDetailsData;
  @Input() buttonConfig = { "formName": "createInventorySimulation" };
  activeWizardTab;
  simulationTargetingData = {};
  simulationTargetingWizardProcessed = {};
  targetingType;
  isTargetingComponent = false;
  expandTable = false;
  loaded = true;
  isTargetingSubmit = false;
  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private router: Router) {
    if (this.router && this.router.getCurrentNavigation()) {
      if (this.router.getCurrentNavigation().extras && this.router.getCurrentNavigation().extras.state) {
        this.buttonConfig = this.router.getCurrentNavigation().extras.state.formGroupConfig;
      }
    }
  }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'create-simulation', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: this.title, label: this.title, url: this.router.url });
    sessionStorage.setItem("wizard", JSON.stringify({}));
    sessionStorage.setItem("wizardProcessed", JSON.stringify({}));
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.dimension && changes.dimension.currentValue !== undefined) {
      if (changes.dimension.currentValue === 2) {
        this.page = DatatableConfig.GOAL_SIMULATION_DATATABLE;
      }
    }
  }

  ngAfterViewInit() {
    this.loaded = true;
  }

  getActiveFormTab($event) {
    this.activeFormTab = $event;
  }

  getTargetingInfo(event) {
    if (event) {
      this.targetingType = event['targetingType'];
      this.activeWizardTab = event['activeWizardTab'];
      this.isTargetingComponent = event['isTargetingComponent'];
    }
  }

  onTargetingLoad(event) {
   //     console.log(event)
  }

  submitForm(event) {
    this.simulationTargetingData = event;
    //console.log(event)
  }

  saveProcessedData(event) {
    //    console.log(event)
  }

  getSimulationTargetingData(event) {
    this.simulationTargetingData = event;
  }

  toggleView($event) {
    this.expandTable = $event;
  }

  isTargetingDataSubmit(event) {
    this.isTargetingSubmit = event; 
    setTimeout(res => {
      this.isTargetingSubmit = false; 
    },500);
  }

  getUpdatedTargetingData($event) {
    let wizardProcessed = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    let wizard = JSON.parse(sessionStorage.getItem("wizard"));
    if(wizardProcessed && wizardProcessed['targetingJSON']) {
      this.simulationTargetingWizardProcessed = wizardProcessed['targetingJSON'];
      this.simulationTargetingData = wizard['targetingJSON'];
    }
  }
  
}
