import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-notifications-permissions',
  templateUrl: './notifications-permissions.component.html',
  styleUrls: ['./notifications-permissions.component.scss']
})
export class NotificationsPermissionsComponent implements OnInit {

  constructor(private dataShare: DataShareService) { }

  hasNotificationPermissions: boolean = false;

  ngOnInit(): void {
    // Check if notifications permission has been granted or not
    if (Notification.permission === 'denied' || Notification.permission === 'default') {
      this.hasNotificationPermissions = false;
    } else {
      this.hasNotificationPermissions = true;
    }
  }

  showNotificationEnablePopup() {
    Notification.requestPermission().then(permission => {
      if (permission === 'denied' || permission === 'default') {
        this.hasNotificationPermissions = false;
      } else {
        this.hasNotificationPermissions = true;
      }
      this.dataShare.setNotificationPermission(this.hasNotificationPermissions);
    })
  }

}
