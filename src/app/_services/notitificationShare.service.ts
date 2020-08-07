import { BehaviorSubject } from "rxjs";

export class NotiticationShare {
    private reports = new BehaviorSubject<JSON>(null);

    setReports(data) {
        this.reports.next(data);
    }

    getReports() {
        return this.reports.asObservable();
    }
}