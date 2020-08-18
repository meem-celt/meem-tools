import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dashboard-dropdown',
  templateUrl: './dashboard-dropdown.component.html',
  styleUrls: ['./dashboard-dropdown.component.scss']
})
export class DashboardDropdownComponent implements OnInit {

  @Input() private dropdownOptions = [];
  @Input() private defaultOption = {};
  @Output() public optionChanged = new EventEmitter<{}>();

  selectedOption = {};

  constructor() { }

  handleOptionChange(option) {
    this.selectedOption = option;
    this.optionChanged.emit(option);
  }

  ngOnInit() {
  }

}
