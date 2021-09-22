import { Component, Output, EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'creatives-footer',
  templateUrl: './creatives-footer.component.html',
  styleUrls: ['./creatives-footer.component.scss']
})
export class CreativesFooterComponent {

  @Input() form;

  @Output() public submit = new EventEmitter<boolean>()
  @Output() public close = new EventEmitter<boolean>();

  constructor() { }

}