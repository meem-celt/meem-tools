import { Component, Input, OnInit } from '@angular/core';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';
import { TruncatePipe } from 'src/app/_pipes/truncate/truncate.pipe';
import { topHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
@Component({
  selector: 'app-metadata',
  templateUrl: './metadata.component.html',
  styleUrls: ['./metadata.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class MetadataComponent implements OnInit {
  @Input() metaData: any;
  @Input() expandRevenue: any;
  @Input() metaLoaded: any;
  @Input() count: number;
  @Input() end: number;
  @Input() hidePerformanceRecordSection: Boolean = false;
  constructor(private datePipe: FormatDatePipe,
    private numberPipe: FormatNumberPipe,
    private truncatePipe: TruncatePipe
    ) {
   }
  ngOnInit(): void {
    document.documentElement.style.setProperty('--cards-columns-count', '3');
  }

  ngOnChanges() {
    if (this.count === 0) {
      this.count = this.metaData.length;
    }
  }

  getValue(dict) {
    let value = ''
    switch (dict["pipe"]) {
      case ('formatDate'):
        let pipe = new FormatDatePipe();
        value = this.datePipe.transform(dict["value"]);
        break;
      case ('formatNumber'):
        value = this.numberPipe.transform(dict["value"], "", { 'suffix': true, 'suffixForm': 'short', 'style': 'currency' });
        break;
      case ('truncate'):
        value = this.truncatePipe.transform(dict["value"], 30, '...');
        break;
      default:
        value = dict["value"]
        break;
    }
    return value;
  }
}
