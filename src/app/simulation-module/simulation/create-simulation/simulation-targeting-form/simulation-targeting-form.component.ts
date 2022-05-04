import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { Utility } from 'src/app/_helper/utils';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-simulation-targeting-form',
  templateUrl: './simulation-targeting-form.component.html',
  styleUrls: ['./simulation-targeting-form.component.scss']
})
export class SimulationTargetingFormComponent implements OnInit, AfterViewInit {
  @Input() targetingData = {};
  @Input() targetingType;
  @Input() submit;
  @Input() tabMeta;
  @Input() isSimulationTargeting = false;
  @Input() isDisableClickOnTargeting = false;

  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Output() public targetingLoad = new EventEmitter<boolean>();
  @Output() public isTargetingDisplayDataHidden = new EventEmitter<boolean>();
  @Output() public isOverallTargetingValid = new EventEmitter<boolean>();
  server: string;
  data: any;
  isTargeting = false;
  dataPickUpKey: string;
  preset: string;

  constructor(private cdr : ChangeDetectorRef,
    private dataShare : DataShareService) { }
  
  ngOnInit(): void {
    this.data = JSON.parse(sessionStorage.getItem('simulationWizard'));
    if (this.data && this.data.hasOwnProperty('server')) {
      if(this.data['server']['name'] === 'Fixed') {
         this.isTargeting = false;
         this.valueUpdated.emit(true);
         this.targetingLoad.emit(true);
      } else {
        this.isTargeting = true;
        this.server = this.data['server']['name'];
     }
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes && changes.submit && changes.submit.currentValue !== undefined) {
      if(!this.isTargeting) {
        this.valueUpdated.emit(true);
      }
    }
    if (changes && changes.tabMeta && changes.tabMeta.currentValue) {
      let data = JSON.parse(sessionStorage.getItem('simulationWizard'));
      this.tabMeta = changes.tabMeta.currentValue;
      if (this.tabMeta.hasOwnProperty('lookUpKey') && this.tabMeta['lookUpKey'] ) {
        const mappingKeys = this.tabMeta['mappingKeys'];
        const lookupKey = this.tabMeta['lookUpKey'];
        const server  = data?.['server']?.name ? data['server']['name'] : ''; 
        switch (data[lookupKey]) {
          case ('Inventory'):
            this.targetingType = undefined;
            this.preset = mappingKeys[data[lookupKey]] ? mappingKeys[data[lookupKey]].concat('_'+ server) : '';
            this.dataShare.toggleSimulationTargetingData({});
            return;
          case ('Goal'):
          case ('Campaign'):  
            this.targetingType = mappingKeys[data[lookupKey]];
            this.dataShare.toggleSimulationTargetingData({});
            return;
        }
      }
    }
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  submitForm(event) {
    let data = JSON.parse(sessionStorage.getItem("simulationWizard"));
    Object.assign(data, event);
    sessionStorage.setItem("simulationWizard", JSON.stringify(data));
    setTimeout(() => {
      this.valueUpdated.emit(true);
    },500);
  }

  saveProcessedData(event) {
    let data = JSON.parse(sessionStorage.getItem("simulationWizardProcessed"));
    Object.assign(data, event);
    sessionStorage.setItem("simulationWizardProcessed", JSON.stringify(data));
  }

  get targetingJSON() {
    if (this.dataPickUpKey && Utility.resolve(this.dataPickUpKey, this.data)) {
      return Utility.resolve(this.dataPickUpKey, this.data);
    } else if (this.data && this.data.hasOwnProperty('targetingJSON')) {
      return this.data['targetingJSON'];
    }
    return undefined;
  }

}
