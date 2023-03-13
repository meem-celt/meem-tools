import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ChangeDetectorRef, Renderer2, ChangeDetectionStrategy } from '@angular/core';
import { UserService } from 'src/app/_services/user.service';

@Component({
  selector: 'right-click-dropdown',
  templateUrl: './right-click-dropdown.component.html',
  styleUrls: ['./right-click-dropdown.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RightClickDropdownComponent implements OnChanges {
  @Output() selectedOption = new EventEmitter<any>();
  @Input() rightClickData: any;
  scrollListener: any;
  showDropdown = false;
  options: any[] = [];
  displayOptions: any[] = [];
  data: any;
  left = 0;
  top = 0;

  constructor(private cdr: ChangeDetectorRef, private renderer2: Renderer2,
    private userService: UserService) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.rightClickData.currentValue) {
      this.setDropdown(changes.rightClickData.currentValue);
    }
  }

  onSelect(option: any) {
    this.selectedOption.emit({
      option: option,
      data: this.data
    });
    this.closeDropdown();
  }

  closeDropdown() {
    if (this.scrollListener) {
      this.scrollListener();
    }
    this.showDropdown = false;
    this.cdr.detectChanges();
  }

  checkConditions(options: any[]) {
    let rightClickOptions = [];
    options.forEach(option => {
      const meta = option['meta'];
      if (typeof(meta) == "object" && meta?.isNull) {
        if (this.data && this.data.hasOwnProperty(meta?.isNull) && (!this.data[meta.isNull] || this.data[meta.isNull] == "")) {          
          rightClickOptions.push(option);
        }
      } else if (typeof(meta) == "object" && meta?.isNotNull) {
        if (this.data && this.data.hasOwnProperty(meta?.isNotNull) && this.data[meta.isNotNull]) {
          rightClickOptions.push(option);
        }
      } else if (typeof (meta) == "object" && meta?.disableBasedOnUsersData && meta.lookUpKey) {
        const data = this.userService.userProfileDetails;
        if (data?.hasOwnProperty(meta.lookUpKey) && data[meta.lookUpKey]) {
          rightClickOptions.push(option);
        }
      } else {
        rightClickOptions.push(option);
      }     
    });
    return rightClickOptions;
  }

  setDropdown(data: any) {
    if (data['event']) {
      this.data = data['data'];
      this.processData();
      this.getXYCordinates(data);
    } else {
      this.options = data['dropdownOptions'];
      this.processData();
    }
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
    this.displayOptions = this.checkConditions(this.options);
  }

  getXYCordinates(data: any){
    this.left = data['event'].x;
    this.top = data['event'].y;

    const screenHeight = window.innerHeight;
    const totalDropdownHeight = (this.displayOptions.length * 32) + 16;

    //If the dropdown goes below visible screen, then push it up
    if (this.top + totalDropdownHeight > screenHeight) {
      this.top -= totalDropdownHeight;
    }

    this.showDropdown = true;
    this.scrollListener = this.renderer2.listen('window', 'scroll', (e) => {
      this.closeDropdown();
    });
    this.cdr.detectChanges();
  }
}
