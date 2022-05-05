import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Input, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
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
export class CreateSimulationComponent implements OnInit, AfterViewInit, OnDestroy {
  title = 'Create Simulation';
  activeFormTab;
  page;
  datatableFilterParams = {};
  @Input() id: number;
  @Input() dimension: string;
  @Input() simulationDetailsData;
  @Input() buttonConfig;
  activeWizardTab;
  simulationTargetingData = {};
  simulationTargetingWizardProcessed = {};
  targetingData = {};
  targetingType;
  isTargetingComponent = false;
  expandTable = false;
  loaded = true;
  isTargetingSubmit = false;
  @ViewChild('basicFormRef') basicFormRef: ElementRef;
  basicFormWidth = 0;
  basicFormHeight = 0;
  isTargetingHidden = false;
  isDisableClickOnTargeting = false;
  goalClickId: number;
  goalPaneToggle = false;
  isOverallTargetingValid = false;

  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private router: Router,
    private cdr : ChangeDetectorRef) {
    if (this.router && this.router.getCurrentNavigation()) {
      if (this.router.getCurrentNavigation().extras && this.router.getCurrentNavigation().extras.state) {
        this.buttonConfig = this.router.getCurrentNavigation().extras.state.formGroupConfig;
      }
    }
    
    this.dataShare.getSimulationTargetingData().subscribe(res => {
      if (res && res['reloadTargeting']) {
        let wizardProcessed = JSON.parse(sessionStorage.getItem("simulationWizardProcessed"));
        let wizard = JSON.parse(sessionStorage.getItem("simulationWizard"));
        wizardProcessed['targetingJSON'] = wizard['targetingJSON'] = {};
        this.simulationTargetingWizardProcessed = wizardProcessed['targetingJSON'];
        this.simulationTargetingData = wizard['targetingJSON'];
        sessionStorage.setItem("simulationWizard", JSON.stringify(wizard));
        sessionStorage.setItem("simulationWizardProcessed", JSON.stringify(wizardProcessed));
      }
    });

    this.dataShare.getGoalPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.goalPaneToggle = result['isOpened'];
        this.goalClickId = result['id'];
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });
  }

  ngOnInit(): void {
    sessionStorage.removeItem("simulationWizard");
    sessionStorage.removeItem("simulationWizardProcessed");
    if(this.id && this.simulationDetailsData && this.simulationDetailsData['name']) {
       this.title = this.simulationDetailsData['name'];
       delete this.simulationDetailsData['id'];
    }
    if(this.id && this.simulationDetailsData) {
      this.isDisableClickOnTargeting = true;
    }
  
    this.dataShare.setStickyHeaderTitle({ 'page': 'create-simulation', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: this.title, label: this.title, url: this.router.url });
    const wizardData = this.id && this.simulationDetailsData ? this.simulationDetailsData : {};
    if(wizardData['dimension'] && wizardData['dimension'].hasOwnProperty('name')) {
      wizardData['dimension'] = wizardData['dimension']['name'] === 'LineItem' ? 'Inventory' : wizardData['dimension']['name']; 
    }
    if(wizardData['ad_server'] && wizardData['ad_server'].hasOwnProperty('name')) {
      wizardData['ad_server'] = wizardData['ad_server']['name'] === 'DFP' ? 'GAM' : wizardData['ad_server']['name'];
    }
    if(wizardData['targeting_dict']) {
      this.simulationTargetingData = wizardData['targeting_dict'];
    }
    sessionStorage.setItem("simulationWizard", JSON.stringify(wizardData));
    sessionStorage.setItem("simulationWizardProcessed", JSON.stringify(wizardData));
    this.setDatatablePageConfig();
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  getActiveFormTab($event) {
    this.activeFormTab = $event;
  }

  getTargetingInfo(event) {
    if (event) {
      this.targetingType = event['targetingType'];
      this.activeWizardTab = event['activeWizardTab'];
      this.isTargetingComponent = event['isTargetingComponent'];
      let wizardProcessed = JSON.parse(sessionStorage.getItem("simulationWizardProcessed"));
      let wizard = JSON.parse(sessionStorage.getItem("simulationWizard"));
      this.simulationTargetingData = wizard['targetingJSON'];
      this.simulationTargetingWizardProcessed = wizardProcessed['targetingJSON']; 
      if(event['targetingData']) {
        this.simulationTargetingData = event['targetingData'];
        this.simulationTargetingWizardProcessed = event['targetingProcessedData'];
        this.isDisableClickOnTargeting = event['isDisableClickOnTargeting'];
      }
      this.isTargetingHidden = this.isTargetingComponent ? false : true;
    }
  }

  submitForm(event) {
    this.simulationTargetingData = event;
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
    }, 500);
  }

  getUpdatedTargetingData($event) {
    let wizardProcessed = JSON.parse(sessionStorage.getItem("simulationWizardProcessed"));
    let wizard = JSON.parse(sessionStorage.getItem("simulationWizard"));
    if (wizardProcessed && wizardProcessed['targetingJSON']) {
      this.simulationTargetingWizardProcessed = wizardProcessed['targetingJSON'];
      this.simulationTargetingData = wizard['targetingJSON'];
    }
  }

  setDatatablePageConfig() {
    if (this.buttonConfig && this.buttonConfig['formName']) {
      if (this.buttonConfig['formName'].includes('create')) {
        switch (this.buttonConfig['formName']) {
          case ('createInventorySimulation'):
              this.page = DatatableConfig.CREATE_INVENTORY_SIMULATION_DATATABLE;
            break;

          case ('createGoalSimulation'):
            this.page = DatatableConfig.CREATE_GOAL_SIMULATION_DATATABLE;
            break;

          default:
            this.page = DatatableConfig.CREATE_INVENTORY_SIMULATION_DATATABLE;
            break;
        }
      }
    } else {
      this.buttonConfig = {};
      if (this.id && this.dimension && this.dimension['name']) {
        let ad_server = this.simulationDetailsData?.['ad_server'] ? this.simulationDetailsData?.['ad_server'] : '';
        ad_server = ad_server === 'GAM' ? 'DFP' : ad_server;
        this.buttonConfig['formName'] = 'editSimulation_' + this.dimension['name'] + (ad_server ? '_' + ad_server : '');
        this.page = this.dimension['name'] + 'SimulationDatatable' + (ad_server ? '_' + ad_server : '');
      } else {
        this.buttonConfig['formName'] = 'createInventorySimulation';
        this.page = DatatableConfig.CREATE_INVENTORY_SIMULATION_DATATABLE;
      }
    }
  }

  discardSimulationCreate() {
    if(this.id) {
      this.router.navigate(['/simulation']);
    } else {
      this.dataShare.showDialogBox({
        icon: 'icon2-warning',
        title: 'Discard',
        message: 'Are you sure you want to discard changes?',
        actions: [
          {
            text: 'Cancel',
            class: "btn btn-light btn-lg sbh-14 d-color mr-2",
            onClick: () => { }
          }, {
            text: 'Discard',
            class: "btn btn-primary sbh-14 btn-lg",
            closeable: true,
            onClick: () => {
              this.router.navigate(['/simulation']);
            }
          }
        ]
      });
    }
  }

  setWidthTargetingForm() {
    if(this.basicFormRef && this.basicFormRef.nativeElement) {
      let targetStyle = window.getComputedStyle(this.basicFormRef.nativeElement, null);
      this.basicFormWidth = parseInt(targetStyle.getPropertyValue("width").split('p')[0]) - 2;
      this.basicFormHeight = parseInt(targetStyle.getPropertyValue("height").split('p')[0]) + 1;
      document.documentElement.style.setProperty(`--simulation-height`, this.basicFormHeight.toString());
    }
  }

  ngOnDestroy() {
    sessionStorage.removeItem("simulationWizard");
    sessionStorage.removeItem("simulationWizardProcessed");
    this.simulationTargetingData = this.simulationTargetingWizardProcessed = {};
    this.dataShare.toggleTargetingTabSelected({});
    this.dataShare.toggleSimulationTargetingData({});
  }

  checkIfTargetingHidden(event) {
    this.isTargetingHidden = event;
  }

  onTargetingLoad($event) {
    this.isOverallTargetingValid = $event;
  }
}
