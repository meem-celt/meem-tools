import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-common-dropdown',
  templateUrl: './common-dropdown.component.html',
  styleUrls: ['./common-dropdown.component.scss']
})
export class CommonDropdownComponent implements OnInit {
  @Input() drodDownItems : [];
  @Input() styleCSS;
  @Output() public dropdownSelect = new EventEmitter<boolean>();
  constructor() { }

  ngOnInit(): void {
  }

  setDroddownValue(option) {
    console.log(option);
  //  this.dropdownSelect.emit(option);
  }
}
