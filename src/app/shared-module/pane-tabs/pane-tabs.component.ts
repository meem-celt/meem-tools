import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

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
  @Input() vertical: boolean = false;
  @Input() icons: Array<string>;
  @Input() activeTabIndex = 0;
  @Input() submitForm: boolean;

  constructor(private mixpanelService: MixpanelService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.reset) {
      this.activeTabIndex = 0;
    }
  }

  change(tab: number) {
    if (this.submitForm) {
      this.changeTab.emit(tab);
    } else {
      this.activeTabIndex = tab;
      this.changeTab.emit(tab);
    }
    this.mixpanelService.sidePaneTabChangedEvent(this.tabs[tab]);
  }
}
