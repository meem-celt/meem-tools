import { Component, Output, EventEmitter, Input, SimpleChanges } from '@angular/core';

@Component({
  selector: 'creatives-footer',
  templateUrl: './creatives-footer.component.html',
  styleUrls: ['./creatives-footer.component.scss']
})
export class CreativesFooterComponent {

  @Input() form;

  @Output() public submit = new EventEmitter<boolean>()
  @Output() public close = new EventEmitter<boolean>();

  disabled: boolean = false;

  constructor() { }

  ngOnChanges(changes:SimpleChanges) {
    if (changes.form && changes.form.currentValue !== undefined) {
      this.form = changes.form.currentValue;
    }
  }

  handleSubmit() {
    this.submit.emit(true);
    this.disabled = true;

    // To prevent multiple API calls
    setTimeout(() => {
      this.disabled = false;
    }, 2000);
  }
}