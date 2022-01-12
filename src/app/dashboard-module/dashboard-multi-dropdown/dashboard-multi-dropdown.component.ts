import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dashboard-multi-dropdown',
  templateUrl: './dashboard-multi-dropdown.component.html',
  styleUrls: ['./dashboard-multi-dropdown.component.scss']
})
export class DashboardMultiDropdownComponent {
  @Output() optionChanged = new EventEmitter<{}>();
  @Input() dropdownOptions = [];
  @Input() selectedOption = {};
  @Input() disabled: boolean;
  isExpanded = false;

  constructor() { }

  handleOptionChange(option: any, subOption: string, i: number) {
    this.addRemoveClass(i, false);
    this.selectedOption = { 'option': option, 'subOption': subOption };
    this.optionChanged.emit(this.selectedOption);
    this.isExpanded = false;
  }

  hide(event: any, i: number) {
    setTimeout(() => {
      Array.from(document.getElementsByClassName('nested-dropdown')).forEach(el => {
        if (el['id'] == ('nestedDropdown' + i)) {
          el['style']['display'] = 'block';
        } else {
          el['style']['display'] = 'none';
        }
      });
    }, 50);
    event.stopPropagation();
  }

  addRemoveClass(i: number, add: boolean) {
    if (add) {
      document.getElementById('normalDropdown' + i).classList.add('open-nested');
    } else {
      document.getElementById('normalDropdown' + i).classList.remove('open-nested');
    }
  }
}
