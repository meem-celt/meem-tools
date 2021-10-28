import { TestBed } from '@angular/core/testing';

import { MetaDataAutoPopulateService } from './metadata-auto-populate.service';

describe('MetaDataAutoPopulateService', () => {
  let service: MetaDataAutoPopulateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MetaDataAutoPopulateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
