import { Component, ElementRef, HostListener, Input, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'double-click-field',
  templateUrl: './double-click-field.component.html',
  styleUrls: ['./double-click-field.component.scss']
})
export class DoubleClickFieldComponent {
  @Output() public valueChanges = new EventEmitter<any>();
  @Output() public emitEditMode = new EventEmitter<boolean>();

  @Input() value: any;
  @Input() editMode;

  constructor() { }

  update() {
    this.valueChanges.emit(this.value);
  }

  updateEditMode(flag) {
    this.emitEditMode.emit(flag);
  }
}
