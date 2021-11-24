import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-contextual-push-history',
  templateUrl: './contextual-push-history.component.html',
  styleUrls: ['./contextual-push-history.component.scss']
})
export class ContextualPushHistoryComponent implements OnInit {
  @Input() id: any;
  @Input() name: string;
  loaded = false;
  constructor() { }

  ngOnInit(): void {
    setTimeout(() => {
      this.loaded = true;
    }, 2000);
  }

}
