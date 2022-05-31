import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-simple-toggle',
  templateUrl: './simple-toggle.component.html',
  styleUrls: ['./simple-toggle.component.scss']
})
export class SimpleToggleComponent {
  @Input() offText: string;
  @Input() onText: string;
  @Input() on: boolean;
  @Input() className: string;
  @Input() small: Boolean = false;
  @Output() toggled: EventEmitter<boolean> = new EventEmitter();

  constructor() { }

  onClick() {
    this.on = !this.on;
    this.toggled.emit(this.on);
  }

}
