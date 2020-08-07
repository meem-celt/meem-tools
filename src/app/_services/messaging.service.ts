import { Injectable } from '@angular/core';
import { AngularFireMessaging } from '@angular/fire/messaging';
import { BehaviorSubject } from 'rxjs';
import { NotiticationShare } from './notitificationShare.service';
import { ApiService } from './api.service';
@Injectable()
export class MessagingService {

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
        console.log(token);
        this.registerDevice(token);
      },
      (err) => {
        console.error('Unable to get permission to notify.', err);
      }
    );
  }

  registerDevice(token) {
    let fcm = {
      'registration_id' : token,
      'active': true,
      'type': 'web'
    };
    this.api.registerFCM(fcm).subscribe();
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
        this.notitficationShare.setReports(data);
        break;
    }
  }
}