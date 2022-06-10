import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-pane-tabs',
  templateUrl: './pane-tabs.component.html',
  styleUrls: ['./pane-tabs.component.scss']
})
export class PaneTabsComponent implements OnChanges {
  @Output() changeTab = new EventEmitter<number>();
  @Input() tabs: Array<any>;
  @Input() count: Array<number>;
  @Input() isValid: Array<boolean>;
  @Input() reset: any;
  @Input() darkMode: boolean;
  @Input() small: boolean;
  //use below varibles if tab has form
  @Input() errorFree: boolean;
  @Input() form: boolean;
  activeTabIndex = 0;
  currentTab: any;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.reset) {
      this.activeTabIndex = 0;
    }
    changes?.errorFree?.currentValue ? this.activeTabIndex = this.currentTab : true;
  }

  change(tab: number) {
    this.currentTab = tab;
    if (this.form) {
      this.changeTab.emit(tab);
    } else {
      this.activeTabIndex = tab;
      this.changeTab.emit(tab);
    } 
  }
}
