import { BehaviorSubject } from "rxjs";
import { Injectable } from "@angular/core";

@Injectable()
export class NotiticationShare {
    private reports = new BehaviorSubject<JSON>(null);

    setReports(data) {
        this.reports.next(data);
    }

    getReports() {
        return this.reports.asObservable();
    }
}