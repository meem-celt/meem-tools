import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-common-text-format',
  templateUrl: './common-text-format.component.html',
  styleUrls: ['./common-text-format.component.scss']
})
export class CommonTextFormatComponent {
  @Input() value;
  @Input() type;

  constructor() { }
}
