import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-toggle',
  templateUrl: './toggle.component.html',
  styleUrls: ['./toggle.component.scss']
})
export class ToggleComponent {
  @Input() offText: string;
  @Input() onText: string;
  @Input() on: boolean;
  @Input() className: string;
  @Output() toggled: EventEmitter<boolean> = new EventEmitter();

  constructor() { }

  onClick() {
    this.on = !this.on;
    this.toggled.emit(this.on);
  }
}
