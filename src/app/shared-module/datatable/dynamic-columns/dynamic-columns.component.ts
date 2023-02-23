import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';

@Component({
  selector: 'datatable-dynamic-columns',
  templateUrl: './dynamic-columns.component.html',
  styleUrls: ['./dynamic-columns.component.scss']
})
export class DynamicColumnsComponent implements OnChanges {
  @ViewChild('columnSelectionTarget') columnSelectionTarget;
  @Output() public updateDynamicColumn = new EventEmitter<any>();
  @Input() columns: any;
  @Input() columnSelection = false;
  dynamicColumns = [];
  
  ngOnChanges(changes: SimpleChanges): void {
    if (changes.columns.currentValue) {
      this.dynamicColumns = this.getDynamicColumns();
      this.reset();
    }  
  }

  getDynamicColumns() {
    return [...this.columns].filter(col => col.isDimension && col.meta?.showInDynamicDimension);
  }


  columnSelectionChange(event, index) {
    this.dynamicColumns[index]['isChecked'] = event.target.checked;
  }

  applyChanges() {
    this.updateDynamicColumn.emit(this.dynamicColumns.filter(el => el.isChecked).map(el => el.dataKey));
  }

  reset() {
    for (let i=0;i<this.dynamicColumns.length;i++) {
      this.dynamicColumns[i]['isChecked'] = true;
    }
  }

}
