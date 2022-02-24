import { TestBed } from '@angular/core/testing';

import { HistoryUtilsService } from './history-utils.service';

describe('HistoryUtilsService', () => {
  let service: HistoryUtilsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HistoryUtilsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
