import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WizardService {
  private wizardToggle = new Subject<any>();

  constructor() { }

  toggleWizard(state) {
    return this.wizardToggle.next(state);
  }

  getToggleWizard() {
      return this.wizardToggle.asObservable();
  }
}
