import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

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

  constructor(private router: Router,
    private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService) { }

  async isUrlActive(url) {
    let isUrlActive = false;
    await lastValueFrom(this.pageConfig.getPagePermissions()).then(result => {
      if (Array.isArray(result)) {
        return isUrlActive = result.some(el => el.name === url);
      }
    }, err => { return isUrlActive = false; });
    return isUrlActive;
  }


  async navigate(id: string) {
    if (await this.isUrlActive('/core/lineItemDetail')) {
      this.router.navigate(['/core/lineItemDetail/', id]);
    }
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
      currency: popUpMeta.currency?.shortForm,
      datatable: false
    }
    this.dataShare.setPopUpInfo({
      data: this.popUpData,
      event: event
    })
  }
}
