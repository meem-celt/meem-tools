import { Component, ElementRef, Input, OnChanges, SimpleChanges, ViewChild, ChangeDetectorRef } from '@angular/core';
import { NumberFormatPipe } from 'src/app/_pipes/numberformat/number-format.pipe';
import { FormatCurrencyPipe } from 'src/app/_pipes/FormatCurreny/format-currency.pipe';

@Component({
  selector: 'wizard-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss']
})
export class SummaryComponent implements OnChanges {
  @ViewChild('metaElement') metaElement: ElementRef;
  @Input() data: any;
  @Input() componentName: string;
  name = "Goal";
  targetingCount = 0;
  metaData = [];

  constructor(private numberFormatPipe: NumberFormatPipe, private formatCurrencyPipe: FormatCurrencyPipe,
    private cdr: ChangeDetectorRef) { }

  ngOnChanges (changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue) {
      this.data = changes.data.currentValue;
      this.targetingCount = 0;
    }
    if (changes.keys && changes.keys.currentValue) {
    }
  }

  get metaHeight() {
    if (this.metaElement &&  this.metaElement.nativeElement) {
      return this.metaElement.nativeElement.offsetHeight + 50;
    } else {
      return 0;
    }
  }
}
