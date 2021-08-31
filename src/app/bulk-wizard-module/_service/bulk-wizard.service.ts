import { Injectable } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BulkWizardService {
  private bulkWizardToggle = new Subject<any>();
  private clearDisplayData = new BehaviorSubject<boolean>(false);

  constructor() { }

  toggleWizard(state) {
    return this.bulkWizardToggle.next(state);
  }

  getToggleWizard() {
    return this.bulkWizardToggle.asObservable();
  }

  getClearDisplayData() {
      return this.clearDisplayData.asObservable();
  }
  
  setClearDisplayData(state) {
      return this.clearDisplayData.next(state);
  }
}
