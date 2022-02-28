import { Component, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-contextual-push-history',
  templateUrl: './contextual-push-history.component.html',
  styleUrls: ['./contextual-push-history.component.scss']
})
export class ContextualPushHistoryComponent implements OnInit, OnChanges {
  @Input() historyData: any;
  @Output() public switchToDebulgLogEvent = new EventEmitter<{}>();
  loaded = false;
  tab = 1;
  disablePane: boolean;
  contextualHistoryData;
  constructor(private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 80 });
  }

  ngOnChanges(changes:SimpleChanges) {
    if(changes && changes.historyData && changes.historyData.currentValue !== undefined) {
      this.dataShare.setLoaderState({ loading: false });
      this.contextualHistoryData = {
        id: this.historyData['id'],
        name: this.historyData['name'],
        type: this.historyData['type'],
      }
      this.loaded = true;
      this.disablePane = this.historyData['disablePane'];
    }
  }

}
