import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';

@Component({
  selector: 'datatable-dynamic-columns',
  templateUrl: './dynamic-columns.component.html',
  styleUrls: ['./dynamic-columns.component.scss']
})
export class DynamicColumnsComponent {
  @ViewChild('columnSelectionTarget') columnSelectionTarget;
  @Output() public updateDynamicColumn = new EventEmitter<any>();
  @Input() columns: any;
  @Input() columnSelection = false;


  columnSelectionChange(event, id) {
    const index = this.columns.findIndex(el => el.id===id);
    if (index >= 0) {
      this.columns[index]['isChecked'] = event.target.checked;
    }
  }

  applyChanges() {
    this.updateDynamicColumn.emit(this.columns.filter(el => el.isChecked).map(el => el.dataKey));
  }


}
