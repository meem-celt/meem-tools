import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'app-date-toggler',
  templateUrl: './date-toggler.component.html',
  styleUrls: ['./date-toggler.component.scss'],
})
export class DateTogglerComponent implements OnInit {

  @Input() public default: boolean;
  @Output() public isYearly = new EventEmitter<boolean>();
  yearly = false;


  isYearlyTrue(value) {
    this.yearly = value;
    this.isYearly.emit(value);
  }

  ngOnChanges(changes) {
    if (changes && changes.default.currentValue !== changes.default.previousValue && changes.default.previousValue !== undefined) {
      this.default = changes.default.currentValue;
      this.isYearlyTrue(this.default);
    }
  }

  ngOnInit() {
    if (this.default) {
      this.yearly = this.default;
    }
  }

}
