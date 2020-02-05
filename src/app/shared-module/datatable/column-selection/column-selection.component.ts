import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-column-selection',
  templateUrl: './column-selection.component.html',
  styleUrls: ['./column-selection.component.scss']
})
export class ColumnSelectionComponent implements OnInit {
  @Input() public tableId;
  @Output() public changeSelectionColumn = new EventEmitter<any>();

  columnSelection = false;
  columns: any;
  constructor(private service: ApiService) { }

  ngOnInit() {
    this.tableId = 1;
    this.getColumns();
  }

  getColumns() {
    this.service.getDatatableColumnSelection(this.tableId).subscribe((result) => {
      this.columns = result;
    });
  }

  columnSelectionChange(event, id) {
    const column = {'id': id, 'isChecked': event.target.checked};
    this.changeSelectionColumn.emit(column);
  }
  
}
