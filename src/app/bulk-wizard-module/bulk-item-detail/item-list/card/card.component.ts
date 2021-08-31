import { Component, Input } from '@angular/core';

@Component({
  selector: 'bulk-wizard-lineItem-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss']
})
export class BulkCardComponent {
  @Input() data: any;
  @Input() validation: boolean;

  constructor() { }
}
