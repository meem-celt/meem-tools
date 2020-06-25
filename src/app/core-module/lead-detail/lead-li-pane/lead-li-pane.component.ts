import { Component, Input, OnChanges, SimpleChanges, Renderer2 } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { LineItemMetaData } from 'src/app/_models/lineItem';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { FormatCurrencyPipe } from 'src/app/_pipes/FormatCurreny/format-currency.pipe';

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
  

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private service: ApiService,
    private preference: PrefrencesService,
    private renderer: Renderer2
  ) {
    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
      }
    });
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
    this.renderer.addClass(document.body, 'overflow-hidden');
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

  navigateLineItemDetail() {
    this.router.navigateByUrl('core/lineItemDetail/' + this.lineItemdata.id);
  }

  ngOnDestroy() {
    this.renderer.removeClass(document.body, 'overflow-hidden');
  }
}
