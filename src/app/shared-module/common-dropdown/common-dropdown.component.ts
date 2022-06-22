import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-common-dropdown',
  templateUrl: './common-dropdown.component.html',
  styleUrls: ['./common-dropdown.component.scss']
})
export class CommonDropdownComponent implements OnInit {
  @Input() icon: string;
  @Input() iconClass: string;
  @Input() drodDownItems : [];
  @Input() styleCSS;
  @Input() dropDownPlacement;
  @Output() public dropdownSelect = new EventEmitter<boolean>();
  constructor() { }

  ngOnInit(): void {
  }

  setDroddownValue(option) {
    console.log(option);
  //  this.dropdownSelect.emit(option);
  }

  getStyle() {
    return {
      'left.px': this.styleCSS?.left ? this.styleCSS.left : '', 'top.px': this.styleCSS?.top ? this.styleCSS.top : '',
      'right.px': this.styleCSS?.right ? this.styleCSS.right : '', 'bottom.px': this.styleCSS?.bottom ? this.styleCSS.bottom : ''
    }
  }
}
