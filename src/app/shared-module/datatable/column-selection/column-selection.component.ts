import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, ViewChild, HostListener } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-column-selection',
  templateUrl: './column-selection.component.html',
  styleUrls: ['./column-selection.component.scss']
})
export class ColumnSelectionComponent implements OnChanges {
  @Input() public tableId;
  @Input() public minSelectionAllowed;
  @Input() public maxSelectionAllowed;
  @Output() public changeSelectionColumn = new EventEmitter<any>();
  @ViewChild('columnSelectionTarget', {static: false}) columnSelectionTarget;
  @ViewChild('iconTarget', {static: false}) iconTarget;
  
  columnSelection = false;
  columns: any;

  
  constructor(private service: ApiService) {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.tableId && changes.tableId.currentValue !== undefined) {
      this.getColumns();
    }
  }

  @HostListener('document:mousedown', ['$event'])
  onClick(event): void {
    if (this.iconTarget && !this.iconTarget.nativeElement.contains(event.target) 
          && this.columnSelection && this.columnSelectionTarget 
          && !this.columnSelectionTarget.nativeElement.contains(event.target)) {
      this.columnSelection = false;
    }
  }
  
  getColumns() {
    this.service.getDatatableColumnSelection(this.tableId).subscribe((result) => {
      this.columns = result;
    });
  }

  checkMinMaxCounts(event) {
    const columnsCheckedCount = this.columns.filter(p => p.isChecked == true);
    if (event.target.checked && (columnsCheckedCount.length == this.maxSelectionAllowed)) {
      event.preventDefault()
      return false;
    }
    if (!event.target.checked && (columnsCheckedCount.length == this.minSelectionAllowed)) {
      event.preventDefault()
      return false;
    }
    return true;
  }

  columnSelectionChange(event, id) {
    if (!this.checkMinMaxCounts(event)) {
      return false;
    }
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
