import { BehaviorSubject, Subject } from "rxjs";
import { Injectable } from "@angular/core";

@Injectable({
  providedIn: 'root'
})
export class HistoryDatashareService {
  private historyPaneToggle = new BehaviorSubject<{}>({});
  private debugLogToggle = new BehaviorSubject<{}>({});
  constructor() { }

  toggleHistoryPane(state) {
    this.historyPaneToggle.next(state);
  }

  getHistoryPane() {
    return this.historyPaneToggle.asObservable();
  }

  toggleDebugLog(state) {
    this.debugLogToggle.next(state);
  }

  getDebugLog() {
    return this.debugLogToggle.asObservable();
  }
}
