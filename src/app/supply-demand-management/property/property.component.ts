import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-property',
  templateUrl: './property.component.html',
  styleUrls: ['./property.component.scss'],
  host: {
    class: 'rounded bmg-color p-3 m-3 w-100'
  }
})
export class PropertyComponent {
  @Input() data;

}
