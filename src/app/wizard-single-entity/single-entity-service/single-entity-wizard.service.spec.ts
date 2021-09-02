import { TestBed } from '@angular/core/testing';

import { SingleEntityWizardService } from './single-entity-wizard.service';

describe('SingleEntityWizardService', () => {
  let service: SingleEntityWizardService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SingleEntityWizardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
