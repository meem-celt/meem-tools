import { Component, ElementRef, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { BsDropdownDirective } from 'ngx-bootstrap/dropdown';

@Component({
  selector: 'app-common-dropdown',
  templateUrl: './common-dropdown.component.html',
  styleUrls: ['./common-dropdown.component.scss']
})
export class CommonDropdownComponent implements OnInit {
  @Input() icon: string;
  @Input() iconClass: string;
  @Input() dropDownItems;
  @Input() styleCSS;
  @Input() dropDownPlacement;
  @Input() isDropUp = false;
  @Input() isCloseDropdown = false;
  @Input() externalData = {};
  @Output() public dropdownSelect = new EventEmitter<boolean>();
  @ViewChild('mainDropDownRef') mainDropDownRef: BsDropdownDirective;
  @ViewChild('dropDownRef') dropDownRef: ElementRef;
  constructor() { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.styleCSS?.currentValue && changes.styleCSS.currentValue !== undefined) {
      this.setStyle();
    }

    if (changes?.isCloseDropdown?.currentValue !== undefined && !changes.isCloseDropdown.firstChange) {
        this.mainDropDownRef.hide();
    }
  }

  setStyle() {
    document.documentElement.style.setProperty(`--dropdown-top`, this.styleCSS?.top ? this.styleCSS.top : '');
    document.documentElement.style.setProperty(`--dropdown-left`, this.styleCSS?.left ? this.styleCSS.left : '');
    document.documentElement.style.setProperty(`--dropdown-right`, this.styleCSS?.right ? this.styleCSS.right : '');
    document.documentElement.style.setProperty(`--dropdown-bottom`, this.styleCSS?.bottom ? this.styleCSS.bottom : '');
  }

  setDropdownValue(option) {
    if (!option?.subOptions) {
      this.dropdownSelect.emit(option);
    }
  }

  isHidden(config) {
    let isHidden = false;
    if(config?.checkIfHidden?.lookUpKey) {
      const lookUpKey = config.checkIfHidden.lookUpKey;
      const value = config.checkIfHidden.value;
      isHidden = this.externalData[lookUpKey] === value ? true : false;
    }
    return isHidden;
  }


  setStyleMainDropDown(ref) {
    if(this[ref] && this[ref].nativeElement) {
      let targetStyle = window.getComputedStyle(this[ref].nativeElement, null);
      let mainDropDownWidth = parseInt(targetStyle.getPropertyValue("width").split('p')[0]);
      return mainDropDownWidth ? (-mainDropDownWidth + 15) + 'px !important' : 0;
    }
  }
}
