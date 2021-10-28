import { Component, Input, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'bulk-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})
export class ItemListComponent implements OnChanges {
  @Output() public lineItemSelection = new EventEmitter<boolean>();
  @Output() public addLineItem = new EventEmitter<void>();
  @Output() public updateSubmit = new EventEmitter<void>();
  @Input() lineItems: any = [];
  @Input() lead;
  @Input() itemSelected: number;
  @Input() validations;

  constructor() { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.lineItems && changes.lineItems.currentValue) {
      this.lineItems = changes.lineItems.currentValue;
    }
    if (changes.validations && changes.validations.currentValue) {
      this.validations = changes.validations.currentValue;
    }
  }

  selection(index) {
    if (this.itemSelected != index) {
      this.updateSubmit.emit();

      setTimeout(() => {
        this.lineItemSelection.emit(index);
      }, 50);
    }
  }

  addItem() {
    this.updateSubmit.emit();

    setTimeout(() => {
      this.addLineItem.emit();
    }, 50);
  }
}
