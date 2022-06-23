import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-common-dropdown',
  templateUrl: './common-dropdown.component.html',
  styleUrls: ['./common-dropdown.component.scss']
})
export class CommonDropdownComponent implements OnInit {
  @Input() icon: string;
  @Input() iconClass: string;
  @Input() drodDownItems: [];
  @Input() styleCSS;
  @Input() dropDownPlacement;
  @Output() public dropdownSelect = new EventEmitter<boolean>();
  constructor(private dataShare: DataShareService,
    private utilsService: UtilsService) { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.styleCSS && changes.styleCSS.currentValue && changes.styleCSS.currentValue !== undefined) {
      this.setStyle();
    }
  }

  setStyle() {
    document.documentElement.style.setProperty(`--dropdown-top`, this.styleCSS?.top ? this.styleCSS.top : '');
    document.documentElement.style.setProperty(`--dropdown-left`, this.styleCSS?.left ? this.styleCSS.left : '');
    document.documentElement.style.setProperty(`--dropdown-right`, this.styleCSS?.right ? this.styleCSS.right : '');
    document.documentElement.style.setProperty(`--dropdown-bottom`, this.styleCSS?.bottom ? this.styleCSS.bottom : '');
  }

  setDroddownValue(option, level) {
    if (!option?.subOptions) {
      this.dropdownSelect.emit(option);
    }
  }

}
