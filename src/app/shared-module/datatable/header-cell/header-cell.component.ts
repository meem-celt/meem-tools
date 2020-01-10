import { Component, OnInit, Input, Output, EventEmitter, ElementRef } from '@angular/core';
declare var $:any;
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
  @Input() index: number;
  expand = false;
  isCheckBox = false;

  over = false;

  constructor(private elRef:ElementRef) {
   }

  ngOnInit() {
    this.isCheckBox = this.headerColumn.name == 'Checkbox' ? true: false;
  }

  ngAfterViewInit(){
  
  }

  toggleTableView() {
    this.expand = !this.expand;
    this.expandable.emit(this.expand);
  }

  onOver(event) {
    this.over = event;
  }

  sort(columnName, ordering) {
    // console.log(columnName, ordering);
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