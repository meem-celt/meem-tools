import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'bulk-wizard-tab',
  templateUrl: './bulk-wizard-tab.component.html',
  styleUrls: ['./bulk-wizard-tab.component.scss']
})
export class BulkWizardTabComponent implements OnInit {

@Input() public activeTabIndex: number;
@Input() public name: string;
@Input() public order: number;

  constructor(
  ) { }

  ngOnInit(): void {
  }


  // component will only emit and event on change of the tab.
}
