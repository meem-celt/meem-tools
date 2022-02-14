import { Component, OnInit, Input, Output, EventEmitter, AfterViewChecked, AfterViewInit, ChangeDetectorRef, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
@Component({
  selector: 'app-header-cell',
  templateUrl: './header-cell.component.html',
  styleUrls: ['./header-cell.component.scss']
})
export class HeaderCellComponent implements AfterViewInit {

  @Output() public expandable = new EventEmitter<Boolean>();
  @Output() public changeCheckBoxHeader = new EventEmitter<Boolean>();
  @Output() public sorting = new EventEmitter<Sorting>();
  @Input() headerColumn: any;
  @Input() isExpandable: boolean;
  @Input() checkedHead: Boolean;
  @Input() endKey: number;
  @Input() endColumnType: any;
  @Input() columnKey: any;
  @Input() draggable: boolean = false;
  @Input() isExpand:boolean;
  @Input() insideChart: boolean;

  expand = false;
  isExpandableCheck = false;

  over = false;

  constructor(private cdref: ChangeDetectorRef, private dataShare: DataShareService) {
  }
  ngAfterViewInit() {
    this.reCalculateEndExpand();
  }

  ngOnChanges(changes:SimpleChanges) {
    if(changes && changes.isExpand) {
       this.expand = changes.isExpand.currentValue;
    }
  }

  toggleTableView() {
    this.expand = !this.expand;
    this.expandable.emit(this.expand);
  }

  reCalculateEndExpand() {
    if (this.columnKey === this.endKey && this.headerColumn.columnType === this.endColumnType) {
      this.isExpandableCheck = true;
    }
    this.cdref.detectChanges();
  }

  onOver(event) {
    this.over = event;
  }

  get isEmpty() {
    return this.headerColumn.name === '-';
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

  get isRightAliged() {
    return this.headerColumn.isRightAliged ? 'text-right' : '';
  }
}

export class Sorting {
  orderingKey: String;
  order: String;
}