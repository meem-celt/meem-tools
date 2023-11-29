import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-object-status',
  templateUrl: './object-status.component.html',
  styleUrls: ['./object-status.component.scss']
})
export class ObjectStatusComponent {
  @Input() widgetStatus: any;
  @Input() states_dict: any;
}
