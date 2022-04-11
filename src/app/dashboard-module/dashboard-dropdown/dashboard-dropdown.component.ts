import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dashboard-dropdown',
  templateUrl: './dashboard-dropdown.component.html',
  styleUrls: ['./dashboard-dropdown.component.scss']
})
export class DashboardDropdownComponent implements OnInit {

  @Input() public dropdownOptions = [];
  @Input() public dashboardLarge: boolean = false;
  @Input() public defaultOption = {'label': ''};
  @Input() public customClass: any;
  @Output() public optionChanged = new EventEmitter<{}>();
  @Input() public disabled: boolean = false;
  @Input() public count: number;
  @Input() public lightBackground: boolean;
  public isExpanded: boolean = false;

  selectedOption = {};

  constructor() { }

  handleOptionChange(option) {
    this.isExpanded = false;
    this.selectedOption = option;
    this.optionChanged.emit(option);
  }

  ngOnInit() {
  }

}
