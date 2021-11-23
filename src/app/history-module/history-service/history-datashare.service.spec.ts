import { TestBed } from '@angular/core/testing';
import { HistoryDatashareService } from './history-datashare.service';



describe('CommonDatashareService', () => {
  let service: HistoryDatashareService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HistoryDatashareService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
