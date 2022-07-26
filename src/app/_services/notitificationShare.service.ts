import { Subject } from "rxjs";
import { Injectable } from "@angular/core";

@Injectable()
export class NotificationShare {
    private reports = new Subject<JSON>();
    private campaignPushNotifications = new Subject<JSON | boolean>();
    private notifications = new Subject<JSON>();

    setReports(data) {
        this.reports.next(data);
    }

    getReports() {
        return this.reports.asObservable();
    }

    setCampaignPushNotification(data) {
        this.campaignPushNotifications.next(data);
    }

    getCampaignPushNotifications() {
        return this.campaignPushNotifications.asObservable();
    }

    setOverallNotification(data) {
        this.notifications.next(data);
    }

    getOverallNotifications() {
        return this.notifications.asObservable();
    }
}