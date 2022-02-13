import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-common-widget',
  templateUrl: './common-widget.component.html'
})
export class CommonWidgetComponent {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Input() cardData: any;

  constructor() { }

}
