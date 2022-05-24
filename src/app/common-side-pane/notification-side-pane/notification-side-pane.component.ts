import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-notification-side-pane',
  templateUrl: './notification-side-pane.component.html',
  styleUrls: ['./notification-side-pane.component.scss']
})
export class NotificationSidePaneComponent implements OnInit {
  @Output() public closePane = new EventEmitter<boolean>();
  constructor() { }

  ngOnInit(): void {
  }

}
