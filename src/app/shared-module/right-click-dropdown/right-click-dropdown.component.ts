import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild, ChangeDetectorRef } from '@angular/core';
import { BsDropdownDirective } from 'ngx-bootstrap/dropdown';
import { Subscription } from 'rxjs';

@Component({
  selector: 'right-click-dropdown',
  templateUrl: './right-click-dropdown.component.html',
  styleUrls: ['./right-click-dropdown.component.scss']
})
export class RightClickDropdownComponent implements OnChanges {
  @ViewChild('dropdown') dropdown: BsDropdownDirective;
  @Output() selectedOption = new EventEmitter<any>();
  @Input() rightClickData: any;
  options: any[] = [];
  data: any;
  left: number;
  top: number;
  rightClickSubscription: Subscription;

  constructor(private cdr: ChangeDetectorRef) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.rightClickData.currentValue) {
      this.setDropdown(changes.rightClickData.currentValue);
    }
  }

  onSelect(option) {
    this.selectedOption.emit({
      option: option,
      data: this.data
    })
    this.dropdown.hide();
  }

  onClickOutside(event) {
    this.dropdown.hide();
  }

  setDropdown(data) {
    this.data = data['data'];
    data['event'].preventDefault()
    this.options = data['dropdownOptions'];
    this.processData();
    this.getXYCordinates(data);
    this.dropdown.show();
  }

  processData() {
    this.options = this.options.filter(option => !option.is_deleted);
    this.options.sort((a, b) => a.section - b.section);
    const sections = [...new Set(this.options.map(option => option.section))]
    let sortedOption = [];
    let optionsInSection = [];

    for (let section of sections) {
      optionsInSection = this.options.filter(option => option.section == section);
      optionsInSection.sort((a, b) => a.orderInSection - b.orderInSection);

      if (sortedOption.length) { // Adding borderTop between sections
        optionsInSection[0].borderTop = true;
      }
      sortedOption = sortedOption.concat(optionsInSection);
    }

    this.options = sortedOption;
    this.cdr.detectChanges();
  }

  getXYCordinates(data: any){
    this.left = data['event'].x;
    this.top = data['event'].y;

    const screenHeight = window.innerHeight;
    const totalDropdownHeight = (this.options.length * 32) + 16;

    //If the dropdown goes below visible screen, then push it up
    if(this.top + totalDropdownHeight > screenHeight) {
      this.top -= totalDropdownHeight;
    }
  }
}
