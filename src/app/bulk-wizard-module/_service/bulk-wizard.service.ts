import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BulkWizardService {
  private bulkWizardToggle = new Subject<any>();

  constructor() { }

  toggleWizard(state) {
    return this.bulkWizardToggle.next(state);
  }

  getToggleWizard() {
    return this.bulkWizardToggle.asObservable();
  }
}
