import { Component, Input, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-meta-data-grid',
  templateUrl: './meta-data-grid.component.html',
  styleUrls: ['./meta-data-grid.component.scss']
})
export class MetaDataGridComponent implements OnChanges {
  @Input() data_dict = [];
  @Input() templateColumns = 2;
  @Input() mode = 'light';
  count = 0;
  metaCountDisplay = 6;

  constructor(private cdr: ChangeDetectorRef) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data_dict && changes.data_dict.currentValue) {
      this.data_dict = changes.data_dict.currentValue;
      this.setData();
    }
  }

  setData() {
    if (this.data_dict.length % this.templateColumns != 0) {
      for (let i = 0; i < this.templateColumns - (this.data_dict.length % this.templateColumns); i++) {
        this.data_dict.push({});
      }
    }

    this.count = this.data_dict.length;
    this.metaCountDisplay = this.data_dict.length < 6 ? this.data_dict.length : 6;
    this.cdr.detectChanges();
  }
}
