import { TestBed } from '@angular/core/testing';

import { DashboardUtilService } from './dashboard-util.service';

describe('DashboardUtilService', () => {
  let service: DashboardUtilService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DashboardUtilService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
