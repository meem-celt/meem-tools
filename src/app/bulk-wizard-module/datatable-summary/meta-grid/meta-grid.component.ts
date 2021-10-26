import { Component, Input } from '@angular/core';

@Component({
  selector: 'wizard-meta-grid',
  templateUrl: './meta-grid.component.html',
  styleUrls: ['./meta-grid.component.scss']
})
export class MetaGridComponent {
  @Input() data: any;
  @Input() keys: [];
  metaData = [];
  metaCountDisplay = 6;

  constructor() { }
}
