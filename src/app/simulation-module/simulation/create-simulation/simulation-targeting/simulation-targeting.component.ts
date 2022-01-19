import { Component, Input, OnInit, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-simulation-targeting',
  templateUrl: './simulation-targeting.component.html',
  styleUrls: ['./simulation-targeting.component.scss']
})
export class SimulationTargetingComponent implements OnInit {
  @Input() targetingData = {};
  @Input() targetingType: string = 'goal';
  @Input() submit;
  @Input() tabMeta;
  @Input() isSimulationTargeting = false;
  @Input() simulationTargetingData;
  targetingId;
  activePresetType;
  allFormConfigurations;
  form;
  formValues;
  constructor() { }

  ngOnChanges(changes: SimpleChanges) {
    console.log(changes)
    if (changes && changes.simulationTargetingData && changes.simulationTargetingData.currentValue !== undefined) {
      this.targetingId = changes.simulationTargetingData.currentValue['targetingId'];
      this.activePresetType = changes.simulationTargetingData.currentValue['activePresetType'];
      this.allFormConfigurations = changes.simulationTargetingData.currentValue['allFormConfigurations'];
      this.form = changes.simulationTargetingData.currentValue['form']
      this.formValues = changes.simulationTargetingData.currentValue['formValues']
      console.log(this.targetingId, this.activePresetType, this.allFormConfigurations, this.form)
    }
  }
  ngOnInit(): void {
  }

  onTabSelect(code, name) {

  }

  isTabActive(code) {

  }

  showFormMarker(code) {

  }
}
