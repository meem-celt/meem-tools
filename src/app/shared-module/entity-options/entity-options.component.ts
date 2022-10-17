import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-entity-options',
  templateUrl: './entity-options.component.html',
  styleUrls: ['./entity-options.component.scss']
})
export class EntityOptionsComponent {
  @Input() advertiser: string;
  @Input() brand: string;
  @Input() options = [];
  @Input() loaded = false;
  expand = false;
}
