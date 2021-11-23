import { BehaviorSubject, Subject } from "rxjs";
import { Injectable } from "@angular/core";

@Injectable({
  providedIn: 'root'
})
export class CommonDatashareService {
  private historyPaneToggle = new BehaviorSubject<{}>({});
  constructor() { }

  toggleHistoryPane(state) {
    this.historyPaneToggle.next(state);
  }

  getHistoryPane() {
    return this.historyPaneToggle.asObservable();
  }
}
