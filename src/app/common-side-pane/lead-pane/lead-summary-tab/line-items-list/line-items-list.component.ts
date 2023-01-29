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
  popUpData: any = {};


  constructor(private router: Router, private dataShare: DataShareService) { }

  navigate(id: string) {
    this.router.navigate(['/core/lineItemDetail/', id]);
  }

  setPopupData(event: any, data: any, isShowPopUp:boolean) {
    event.stopPropagation();
    let popUpMeta = data;
    this.popUpData = {
      isShowPopUp: isShowPopUp,
      theme: popUpMeta.theme,
      popUpHeading: popUpMeta.popUpHeading,
      columnHeading: popUpMeta.columnHeading,
      values: popUpMeta.values,
      currency: ((popUpMeta.currency?.shortForm) ?? popUpMeta.currency.name),
      datatable: false
    }
    this.dataShare.setPopUpInfo({
      data: this.popUpData,
      event: event
    })
  }
}
