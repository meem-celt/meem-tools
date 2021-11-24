import { BehaviorSubject, Subject } from "rxjs";
import { Injectable } from "@angular/core";

@Injectable({
  providedIn: 'root'
})
export class HistoryDatashareService {
  private historyPaneToggle = new BehaviorSubject<{}>({});
  private contextualhistoryPaneToggle = new BehaviorSubject<{}>({});
  constructor() { }

  toggleHistoryPane(state) {
    this.historyPaneToggle.next(state);
  }

  getHistoryPane() {
    return this.historyPaneToggle.asObservable();
  }

  toggleContextualHistoryPane(state) {
    this.contextualhistoryPaneToggle.next(state);
  }

  getContextualHistoryPane() {
    return this.contextualhistoryPaneToggle.asObservable();
  }
}
