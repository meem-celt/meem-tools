import { TestBed, inject } from '@angular/core/testing';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { FormatTimePipe } from './format-time.pipe';

describe('FormatTimePipe', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      PrefrencesService
    ]
  }));

  it('create an instance', inject ([PrefrencesService], (preferences: PrefrencesService) => {
    const pipe = new FormatTimePipe(preferences);
    expect(pipe).toBeTruthy();
  }));
});
