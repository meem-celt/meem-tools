import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-contextual-push-history',
  templateUrl: './contextual-push-history.component.html',
  styleUrls: ['./contextual-push-history.component.scss']
})
export class ContextualPushHistoryComponent implements OnInit {
  @Input() id: any;
  @Input() name: string;
  @Input() type: string;
  @Output() public switchToDebulgLogEvent = new EventEmitter<{}>();
  loaded = false;
  tab = 1;
  contextualHistoryData;
  constructor() { }

  ngOnInit(): void {
    setTimeout(() => {
      this.loaded = true;
      this.contextualHistoryData = {
        id: this.id,
        name: this.name,
        type: this.type
      }
    }, 2000);
  }

}