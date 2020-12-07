import { Injectable } from '@angular/core';
import { AngularFireMessaging } from '@angular/fire/messaging';
import { BehaviorSubject } from 'rxjs';
import { NotiticationShare } from './notitificationShare.service';
import { ApiService } from './api.service';
@Injectable()
export class MessagingService {
  currentToken = null;

  currentMessage = new BehaviorSubject(null);
  constructor(private angularFireMessaging: AngularFireMessaging,
    private notitficationShare: NotiticationShare,
    private api: ApiService) {
    this.angularFireMessaging.messaging.subscribe(
      (_messaging) => {
        _messaging.onMessage = _messaging.onMessage.bind(_messaging);
        _messaging.onTokenRefresh = _messaging.onTokenRefresh.bind(_messaging);
      }
    )
  }
  requestPermission() {
    this.angularFireMessaging.requestToken.subscribe(
      (token) => {
        // console.log(token);
        this.currentToken = token;
        this.registerDevice(token);
      },
      (err) => {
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

  registerDevice(token) {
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
        // console.log("new message received. ", payload);
        // this.currentMessage.next(payload);
        this.notification(payload['data']);
      })
  }

  notification(data) {
    switch(data.type){
      case 'reportjob':
        this.notitficationShare.setReports(data);
        break;
    }
  }
}