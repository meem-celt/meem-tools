import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-object-status',
  templateUrl: './object-status.component.html'
})
export class ObjectStatusComponent {
  @Input() widgetStatus: any;
}
