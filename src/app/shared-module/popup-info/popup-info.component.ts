import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-popup-info',
  templateUrl: './popup-info.component.html',
  styleUrls: ['./popup-info.component.scss']
})
export class PopupInfoComponent implements OnChanges {
  @Input() data: any = {};
  popUpHeading: any;
  columnHeading: any[];
  values: any[];
  isShowPopUp = false;
  theme: string;
  currency: string;
  top: number;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data) {
      this.setPopUpData();      
    }
  }
 
  setPopUpData() {   
    this.popUpHeading = this.data['popUpHeading'];
    this.columnHeading = this.data['columnHeading'];
    this.values = this.data['values'];
    this.theme = this.data['theme'];
    this.currency = this.data['currency'];
  }

  getXYCordinates(event: any) {
    this.top -= event.clientY;
  }
}
