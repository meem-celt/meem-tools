import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-wizard-tab',
  templateUrl: './wizard-tab.component.html',
  styleUrls: ['./wizard-tab.component.scss']
})
export class WizardTabComponent implements OnInit {

@Input() public activeTabIndex: number;
@Input() public name: string;
@Input() public order: number;

  constructor(
  ) { }

  ngOnInit(): void {
  }


  // component will only emit and event on change of the tab.
}
