import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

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
  constructor(private dataShare: DataShareService) { }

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

  getData(config) {
    this.dataShare.showDialogBox({
      formName: 'pauseCustomNotifications',
      title: 'Recieve Notification After',
      message : 'Choose from when do you want to receive notifications',
      actions: [
          {
              text: "Cancel",
              class: "btn btn-light btn-lg sbh-14 d-color mr-2"
          }, {
              text: "Pause Notifications",
              closeable: false,
              class: "btn btn-primary sbh-14 btn-lg",
              submit: true,
              onClick: ($event) => {
                console.log($event)
              }
          }
      ]
  });
  }
}
