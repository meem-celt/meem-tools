import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-notification-side-pane',
  templateUrl: './notification-side-pane.component.html',
  styleUrls: ['./notification-side-pane.component.scss']
})
export class NotificationSidePaneComponent implements OnInit {
  loaded = false;
  heading = "Notifications";
  @Output() public closePane = new EventEmitter<boolean>();
  constructor(private service:ApiService) {
  }

  ngOnInit(): void {
    this.loaded = true;
  }

  setNotificationFilter($event) {
    
  }

  closeNav() {
    this.closePane.emit(true);
  }
}
