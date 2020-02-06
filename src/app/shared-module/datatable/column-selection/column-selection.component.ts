import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-column-selection',
  templateUrl: './column-selection.component.html',
  styleUrls: ['./column-selection.component.scss']
})
export class ColumnSelectionComponent implements OnChanges {
  @Input() public tableId;
  @Output() public changeSelectionColumn = new EventEmitter<any>();

  columnSelection = false;
  columns: any;

  
  constructor(private service: ApiService) {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.tableId.currentValue !== undefined) {
      this.getColumns();
    }
  }
  
  getColumns() {
    this.service.getDatatableColumnSelection(this.tableId).subscribe((result) => {
      this.columns = result;
    });
  }
  columnSelectionChange(event, id) {
    const index = this.columns.findIndex(p => p.id == id);
    if (index !== undefined && index > -1) {
      if (event.target.checked === this.columns[index].isChecked) {
        this.columns.splice(index, 0);
      } else {
        this.columns[index].isChecked = event.target.checked;
      }
    } else {
      const column = {'id': id, 'isChecked': event.target.checked};
      this.columns.push(column);
    }
  }
  
  applyChanges() {
    this.changeSelectionColumn.emit(this.columns);
    this.columnSelection = false;
    setTimeout(function() {
      this.getColumns();
    }.bind(this), 2000);
  }
  
}
