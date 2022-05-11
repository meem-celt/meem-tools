import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'wizard-tabs',
  templateUrl: './wizard-tabs.component.html',
  styleUrls: ['./wizard-tabs.component.scss']
})
export class WizardTabsComponent {
  @Output() changeTab = new EventEmitter<number>();
  @Input() activeTabIndex: number;
  @Input() wizardTabs: Array<any>;
  @Input() validations: Array<boolean> = [];

  change(clickIndex: number) {
      this.changeTab.emit(clickIndex);
  }
}
