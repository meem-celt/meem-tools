import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
@Component({
  selector: 'app-header-cell',
  templateUrl: './header-cell.component.html',
  styleUrls: ['./header-cell.component.scss']
})
export class HeaderCellComponent implements OnInit {

  @Output() public expandable = new EventEmitter<Boolean>();
  @Output() public changeCheckBoxHeader = new EventEmitter<Boolean>();
  @Output() public sorting = new EventEmitter<Sorting>();
  @Input() headerColumn: any;
  @Input() isExpandable: boolean;
  @Input() checkedHead: Boolean;
  expand = false;
  isCheckBox = false;

  over = false;

  constructor() {
  }
  ngOnInit() {
    this.isCheckBox = this.headerColumn.name == 'Checkbox' ? true: false;
  }

  toggleTableView() {
    this.expand = !this.expand;
    this.expandable.emit(this.expand);
  }

  onOver(event) {
    this.over = event;
  }

  sort(columnName, ordering) {
    let data = new Sorting();
    data.orderingKey = columnName;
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