import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dashboard-dropdown',
  templateUrl: './dashboard-dropdown.component.html',
  styleUrls: ['./dashboard-dropdown.component.scss']
})
export class DashboardDropdownComponent {
  @Output() optionChanged = new EventEmitter<{}>();
  @Input() dropdownOptions = [];
  @Input() dashboardLarge: boolean = false;
  @Input() defaultOption = {'label': ''};
  @Input() customClass: any;
  @Input() disabled: boolean = false;
  @Input() count: number;
  @Input() lightBackground: boolean;
  isExpanded: boolean = false;
  selectedOption = {};

  handleOptionChange(option) {
    this.isExpanded = false;
    this.selectedOption = option;
    this.optionChanged.emit(option);
  }
}
