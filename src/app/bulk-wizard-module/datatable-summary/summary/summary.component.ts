import { Component, ElementRef, Input, AfterViewInit, OnChanges, SimpleChanges, ViewChild, ChangeDetectorRef } from '@angular/core';
import { format } from 'date-fns';
import { NumberFormatPipe } from 'src/app/_pipes/numberformat/number-format.pipe';
import { FormatCurrencyPipe } from 'src/app/_pipes/FormatCurreny/format-currency.pipe';

@Component({
  selector: 'wizard-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss']
})
export class SummaryComponent implements AfterViewInit, OnChanges {
  @ViewChild('metaElement') metaElement: ElementRef;
  @Input() data: any;
  @Input() keys: any;
  name = "Goal";
  targetingCount = 0;
  metaData = [];

  constructor(private numberFormatPipe: NumberFormatPipe, private formatCurrencyPipe: FormatCurrencyPipe,
    private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    this.getMetaData();
  }

  ngOnChanges (changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue) {
      this.data = changes.data.currentValue;
      this.targetingCount = 0;
      this.getMetaData();
    }
    if (changes.keys && changes.keys.currentValue) {
      this.keys = changes.keys.currentValue;
      this.targetingCount = 0;
      this.getMetaData();
    }
  }

  getMetaData() {
    if (this.data && this.keys) {
      this.metaData = [];
      this.keys.forEach(key => {
        let value = '';
        key['keys'].forEach((el, i) => {
          value += this.format(this.data[el.key], el.type) + (key['keys'].length - 1 != i ? key.separator : '');
        });
        if (value === '' || value === undefined || value === null) {
          value = '-';
        }
        this.metaData.push({ name: key.name, value: value, formatting: '' });
      });
    }

    this.cdr.detectChanges();
  }

  format(val: any, type: string) {
    let value: string;

    if (type == 'date') {
      value = format(new Date(val), "dd MMM '\''") + format(new Date(val), "yy");
    } else if (type == 'datetime') {
      value = format(new Date(val), "dd MMM '\''") + format(new Date(val), "yy hh:mm");
    } else if (type == 'number') {
      if (val) {
        value = this.numberFormatPipe.transform(val);
      } else {
        value = '0';
      }
    } else if (type == 'currency') {
      value = this.formatCurrencyPipe.transform(this.numberFormatPipe.transform(val));
    } else {
      value = val;
    }

    return value;
  }

  get metaHeight() {
    if (this.metaElement &&  this.metaElement.nativeElement) {
      return this.metaElement.nativeElement.offsetHeight + 50;
    } else {
      return 0;
    }
  }
}
