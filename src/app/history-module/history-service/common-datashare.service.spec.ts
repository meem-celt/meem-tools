import { TestBed } from '@angular/core/testing';

import { CommonDatashareService } from './common-datashare.service';

describe('CommonDatashareService', () => {
  let service: CommonDatashareService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CommonDatashareService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
