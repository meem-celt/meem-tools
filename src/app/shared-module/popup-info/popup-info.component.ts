import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-popup-info',
  templateUrl: './popup-info.component.html',
  styleUrls: ['./popup-info.component.scss']
})
export class PopupInfoComponent implements OnInit {
  popUpHeading: any;
  isShowPopUp: boolean;
  columnHeading: any[];
  values: any[];
  theme: string;
  currency: string;
  top: number;
  left: number;

  constructor(private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.dataShare.getPopUpInfo().subscribe((result: any) => {
      if (result?.data) {
        this.setPopUpData(result);
      }
    })
  }
  setPopUpData(result) {
    this.isShowPopUp = result.data.isShowPopUp;
    this.popUpHeading = result.data['popUpHeading'];
    this.columnHeading = result.data['columnHeading'];
    this.values = result.data['values'];
    this.theme = result.data['theme'];
    this.currency = result.data['currency'];
    if (result.data.datatable == false) {
      this.setXYWidth(result.event);
    } else {
      this.getXYCordinates(result.event);
    }
  }

  getXYCordinates(data: any) {
    this.left = data.pageX;
    this.top = data.pageY;
  }

  setXYWidth(data) {
    this.left = data.pageX - 296;
    this.top = data.pageY;
  }
}
