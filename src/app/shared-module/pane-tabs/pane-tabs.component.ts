import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-pane-tabs',
  templateUrl: './pane-tabs.component.html',
  styleUrls: ['./pane-tabs.component.scss']
})
export class PaneTabsComponent implements OnChanges {
  @Output() changeTab = new EventEmitter<number>();
  @Input() public pageName;
  @Input() tabs: Array<any>;
  @Input() count: Array<number>;
  @Input() isValid: Array<boolean>;
  @Input() reset: any;
  activeTabIndex = 0;

  constructor(private service: ApiService) { }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.reset) {
      this.activeTabIndex = 0;
    }
    if(changes?.pageName?.currentValue){
      this.getData(changes.pageName.currentValue);
    }
  }

  change(tab: number) {
    this.activeTabIndex = tab;
    this.changeTab.emit(tab);
  }

  getData(page_name) {
    if (page_name) {
      this.service.getTabConfiguration(page_name).subscribe((result: any) => {
        result.length>0 ? this.tabs = result[0].tab : '';
      });
    }
  }
}
