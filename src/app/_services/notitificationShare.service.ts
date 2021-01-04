import { Subject } from "rxjs";
import { Injectable } from "@angular/core";

@Injectable()
export class NotiticationShare {
    private reports = new Subject<JSON>();

    setReports(data) {
        this.reports.next(data);
    }

    getReports() {
        return this.reports.asObservable();
    }
}