import { Component, ViewChild } from '@angular/core';

@Component({
  selector: 'datatable-dynamic-columns',
  templateUrl: './dynamic-columns.component.html',
  styleUrls: ['./dynamic-columns.component.scss']
})
export class DynamicColumnsComponent {
  @ViewChild('columnSelectionTarget') columnSelectionTarget;
  columnSelection = false;
  columns: any;

  columnSelectionChange(event, id) {

  }

  applyChanges() {

  }


}
