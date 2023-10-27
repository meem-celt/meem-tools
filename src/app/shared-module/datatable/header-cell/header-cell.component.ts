import { Component, Input, Output, EventEmitter, AfterViewInit } from '@angular/core';

@Component({
  selector: 'app-header-cell',
  templateUrl: './header-cell.component.html',
  styleUrls: ['./header-cell.component.scss']
})
export class HeaderCellComponent implements AfterViewInit {
  @Output() expandable = new EventEmitter<Boolean>();
  @Output() changeCheckBoxHeader = new EventEmitter<Boolean>();
  @Output() sorting = new EventEmitter<Sorting>();
  @Input() headerColumn: any;
  @Input() isExpandable: boolean;
  @Input() checkedHead: Boolean;
  @Input() endKey: number;
  @Input() endColumnType: any;
  @Input() columnKey: any;
  @Input() draggable: boolean = false;
  @Input() isExpand: boolean;
  @Input() selected: string = null;
  expand = false;
  isExpandableCheck = false;
  isRightAliged: string;

  ngAfterViewInit() {
    this.reCalculateEndExpand();
    this.isRightAliged = this.headerColumn.isRightAliged ? 'text-end' : '';
  }

  toggleTableView() {
    this.expand = !this.expand;
    this.expandable.emit(this.expand);
  }

  reCalculateEndExpand() {
    if (this.columnKey === this.endKey && this.headerColumn.columnType === this.endColumnType) {
      this.isExpandableCheck = true;
    }
  }

  sort(ordering: string) {
    let data = new Sorting();
    data.orderingKey = this.headerColumn?.orderingField ?? this.headerColumn.dataKey;
    data.order = ordering;
    this.sorting.emit(data)
  }

  checkBox(event) {
    this.changeCheckBoxHeader.emit(event);
  }
}

export class Sorting {
  orderingKey: String;
  order: String;
}
