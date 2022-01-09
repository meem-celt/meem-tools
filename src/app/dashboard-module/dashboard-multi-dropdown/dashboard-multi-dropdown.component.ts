import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';

@Component({
  selector: 'app-dashboard-multi-dropdown',
  templateUrl: './dashboard-multi-dropdown.component.html',
  styleUrls: ['./dashboard-multi-dropdown.component.scss']
})
export class DashboardMultiDropdownComponent implements OnInit {
  @Output() optionChanged = new EventEmitter<{}>();
  @Input() dropdownOptions = [];
  @Input() selectedOption = {};
  isExpanded: boolean = false;

  constructor() { }

  ngOnInit(): void {
      console.log(this.selectedOption);
  }

  handleOptionChange(option: any, subOption: string) {
    this.selectedOption = { 'option': option, 'subOption': subOption };
    this.optionChanged.emit(this.selectedOption);
    this.isExpanded = false;
  }
}
