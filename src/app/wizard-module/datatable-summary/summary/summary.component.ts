import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'wizard-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss']
})
export class SummaryComponent implements OnInit {
  @Input() data: any;
  name = "Goal";
  constructor() { }

  ngOnInit(): void {
  }

}
