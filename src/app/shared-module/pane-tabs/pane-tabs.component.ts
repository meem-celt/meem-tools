import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-pane-tabs',
  templateUrl: './pane-tabs.component.html',
  styleUrls: ['./pane-tabs.component.scss']
})
export class PaneTabsComponent {
  @Output() changeTab = new EventEmitter<number>();
  @Input() tabs: Array<any>;
  @Input() count: Array<number>;
  @Input() isValid: Array<boolean>;
  activeTabIndex = 0;

  change(tab: number) {
    this.activeTabIndex = tab;
    this.changeTab.emit(tab);
  }
}
