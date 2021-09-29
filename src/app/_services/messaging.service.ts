import { Injectable } from '@angular/core';
import { AngularFireMessaging } from '@angular/fire/messaging';
import { BehaviorSubject } from 'rxjs';
import { NotificationShare } from './notitificationShare.service';
import { ApiService } from './api.service';
import { DataShareService } from './dataShare.service';
@Injectable()
export class MessagingService {
  currentToken = null;
  hasPermission: boolean = false;

  currentMessage = new BehaviorSubject(null);
  constructor(private angularFireMessaging: AngularFireMessaging,
    private dataShare: DataShareService,
    private notificationShare: NotificationShare,
    private api: ApiService) {
    this.angularFireMessaging.messages.subscribe(
      (_messaging: AngularFireMessaging) => {
        _messaging.onMessage = _messaging.onMessage.bind(_messaging);
        _messaging.onTokenRefresh = _messaging.onTokenRefresh.bind(_messaging);
      }
    )
  }
  
  requestPermission() {
    this.angularFireMessaging.requestToken.subscribe(
      (token) => {
        this.dataShare.setNotificationPermission(true);
        this.currentToken = token;
        this.registerDeviceWithFCM(token);
        this.registerDeviceWithPhoenix;
      },
      (err) => {
        this.dataShare.setNotificationPermission(false);
        console.error('Unable to get permission to notify.', err);
      }
    );
  }

  removeDevice() {
    if (this.currentToken !== null) {
      this.angularFireMessaging.deleteToken(this.currentToken);
      this.api.deleteFCM(this.currentToken).subscribe();
    }
  }

  registerDeviceWithPhoenix() {
    this.api.getUserProfileDetails().subscribe(result => {
      let data = {
        'topic': result['email'],
        'token': this.currentToken
      }
      this.api.registerDevice(data).subscribe(result => {
        console.log(`Device registered with Phoenix.`);
      }, error => {
        console.log(`Device could not be registered with Phoenix.`);
      });
    })
  }

  deregisterDeviceWithPhoenix() {
    this.api.getUserProfileDetails().subscribe(result => {
      let data = {
        'topic': result['email'],
        'token': this.currentToken
      }
      this.api.deregisterDevice(data).subscribe(result => {
        console.log(`Device registered with Phoenix.`);
      }, error => {
        console.log(`Device could not be registered with Phoenix.`);
      });
    })
  }

  registerDeviceWithFCM(token) {
    let fcm = {
      'registration_id' : token,
      'active': true,
      'type': 'web'
    };
    this.api.registerFCM(fcm).subscribe(() => {
      console.log("Registered new device");
    }, (error) => {
      console.log("This device is already registered");
    });
  }

  receiveMessage() {
    this.angularFireMessaging.messages.subscribe(
      (payload) => {
        console.log("new message received. ", payload);
        // this.currentMessage.next(payload);
        this.notification(payload['data']);
      })
  }

  notification(data) {
    switch(data.type){
      case 'reportjob':
        this.notificationShare.setReports(data);
        break;
      case 'campaignPushNotification':
        this.notificationShare.setCampaignPushNotification(data);
        break;
    }
  }
}