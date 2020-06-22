import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { LineItemMetaData } from 'src/app/_models/lineItem';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';
import { TruncatePipe } from 'src/app/_pipes/truncate/truncate.pipe';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { FormatCurrencyPipe } from 'src/app/_pipes/FormatCurreny/format-currency.pipe';
// import { LineItemDetails } from 'src/app/_models/lineItemDetail';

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
  count: number;
  currencyFormat: string;

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private service: ApiService,
    private datePipe: FormatDatePipe,
    private numberPipe: FormatNumberPipe,
    private truncatePipe: TruncatePipe,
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
    let currencyPipe = new FormatCurrencyPipe(this.preference);
    this.loadTargeting = true;
    this.service.getLineItemMetadata(this.id, '?fields=id,name,lineItemsPane').subscribe((result: any) => {
      if (result) {
        this.lineItemdata = result;
        this.lineItemdata['lineItemsPane'].forEach(element => {
          if(element['formatting'] === 'currency') {
            const val = NumberFormat.nFormatter(element['value'], 2, this.currencyFormat);
            element['value'] = currencyPipe.transform(val['value'] + val['symbol']);
          }
        });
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
}
