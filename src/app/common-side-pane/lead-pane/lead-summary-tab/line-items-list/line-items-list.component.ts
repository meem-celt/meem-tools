import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-line-items-list',
  templateUrl: './line-items-list.component.html',
  styleUrls: ['./line-items-list.component.scss']
})
export class LineItemsListComponent {
  @Input() leadId: number;
  @Input() lineItemData: any;
  @Input() isPackage: boolean;
  end = 3;
  popUpHeading;
  isShowPopUp = false;
  loaded = false;
  columnHeading = [];
  position;
  values = [];
  popUpData: any = {};
  

  constructor(private router: Router, private dataShare: DataShareService) { }

  navigate(id: string) {
    this.router.navigate(['/core/lineItemDetail/', id]);
  }

  setPopupData(event, data) {
    let popUpMeta = data;
    if (popUpMeta.values) {
      for (let i = 0; i < popUpMeta.values.length; i++) {
        this.values[i] = popUpMeta.values[i];
      }
    }
    this.popUpData = {
      isShowPopUp: this.isShowPopUp,
      theme: popUpMeta.theme,
      popUpHeading: popUpMeta.popUpHeading,
      columnHeading: popUpMeta.columnHeading,
      values: this.values,
      currency: popUpMeta.currency,
      datatable: false
    };
    if(event){
      this.position = event;
      }       
    this.dataShare.setPopUpInfo({
      data: this.popUpData,
      event: this.position
    })
    }    
  }
