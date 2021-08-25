import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { LineItemMetaData } from 'src/app/_models/lineItem';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-lead-li-pane',
  templateUrl: './lead-li-pane.component.html',
  styleUrls: ['./lead-li-pane.component.scss']
})

export class LeadLIPaneComponent implements OnChanges {
  @Input() id: number;
  addButtonToggle: any;
  loadTargeting: boolean;
  lineItemdata: LineItemMetaData;
  lineItemMetadata: any;
  lineItemCount: number;
  currencyFormat: string;
  editConfig: {};

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private service: ApiService,
    private utilService: UtilsService,
    private preference: PrefrencesService
  ) {
    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
      }
    });
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
    
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes.id.currentValue) {
      this.id = changes.id.currentValue;
      this.loadData();
    }
  }

  loadData() {
    this.loadTargeting = true;
    this.service.getLineItem(this.id, '?fields=id,name').subscribe((result: any) => {
      if (result) {
        this.lineItemdata = result;
      }
    });
    this.service.getLineItemMetadata(this.id).subscribe((result: any) => {
      if (result) {
        this.lineItemMetadata = result;
      }
    });
  }

  loadTargetingComponent(){
    this.loadTargeting = true;
  }

  closeNav() {
    this.dataShare.toggleLineItemPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }

  openEditPaneTrigger() {
    this.closeNav();
    this.utilService.setCreateEditForm(this.id, '/core/lineItemDetail', 'editLinearLineItem');
  }
}