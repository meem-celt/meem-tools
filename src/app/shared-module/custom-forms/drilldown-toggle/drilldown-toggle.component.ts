import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-drilldown-toggle',
  templateUrl: './drilldown-toggle.component.html',
  styleUrls: ['./drilldown-toggle.component.scss']
})
export class DrilldownToggleComponent {

  @Input() public dropdownOptions = [];
  @Input() public dashboardLarge: boolean = false;
  @Input() public defaultOption = {'label': ''};
  @Input() public pane: boolean = false;
  @Output() public optionChanged = new EventEmitter<{}>();
  
  public isExpanded: boolean = false;

  selectedOption = {};

  constructor() { }

  handleOptionChange(option) {
    this.isExpanded = false;
    this.selectedOption = option;
    this.optionChanged.emit(option);
  }
}
