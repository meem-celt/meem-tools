import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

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
  activeTabName;
  constructor(private dataShare: DataShareService) {
    this.dataShare.getSimulationTargetingData().subscribe(res => {
       if(res) {
        this.targetingId = res['targetingId'];
        this.activePresetType = res['activePresetType'];
        this.allFormConfigurations = res['allFormConfigurations'];
        this.form = res['form']
        this.formValues = res['formValues']
        this.activeTabName = res['activeTabName'];
       }
    });
   }

  ngOnChanges(changes: SimpleChanges) {}
  ngOnInit(): void {
  }

  onTabSelect(code, name) {
     this.dataShare.toggleTargetingTabSelected({'code' : code, 'name' : name});
  }

  isTabActive(formName) {
    return formName.includes(this.activeTabName);
  }

  isShowTabRequired(formName) {
    return this.allFormConfigurations[formName] && this.allFormConfigurations[formName][0] && this.allFormConfigurations[formName][0].meta && this.allFormConfigurations[formName][0].meta['showIsRequired'];
  }

  getActiveTab() {
    return this.activePresetType.filter(el => el.code === this.activeTabName)[0];
  }

  showFormMarker(formName) {
    
  }

}
