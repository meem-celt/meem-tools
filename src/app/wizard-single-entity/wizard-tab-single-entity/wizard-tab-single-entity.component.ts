import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-wizard-tab-single-entity',
  templateUrl: './wizard-tab-single-entity.component.html',
  styleUrls: ['./wizard-tab-single-entity.component.scss']
})
export class WizardTabSingleEntityComponent implements OnInit {
  @Input() public activeTabIndex: number;
  @Input() public name: string;
  @Input() public order: number;
  constructor() { }

  ngOnInit(): void {
  }

}
