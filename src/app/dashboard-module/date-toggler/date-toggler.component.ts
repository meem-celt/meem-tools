import { Component, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-date-toggler',
  templateUrl: './date-toggler.component.html',
  styleUrls: ['./date-toggler.component.scss'],
})
export class DateTogglerComponent implements OnInit {

  yearly = false;
  @Output() public isYearly = new EventEmitter<boolean>();

  constructor() {
  }

  isYearlyTrue(value) {
    this.yearly = value;
    this.isYearly.emit(value);
  }

  ngOnInit() {
  }

}
