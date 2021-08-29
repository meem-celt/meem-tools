import { Component, Input, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'bulk-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})
export class ItemListComponent implements OnChanges {
  @Output() public lineItemSelection = new EventEmitter<boolean>();
  @Output() public addLineItem = new EventEmitter<void>();

  @Input() lineItems: any = [];
  @Input() lead;
  @Input() itemSelected: number;

  constructor() { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.lineItems && changes.lineItems.currentValue) {
      this.lineItems = changes.lineItems.currentValue;
    }
  }

  selection(index) {
    if (this.itemSelected != index) {
      this.lineItemSelection.emit(index);
    }
  }

  addItem() {
    this.addLineItem.emit();
  }
}
