import { TestBed, inject } from '@angular/core/testing';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { FormatNumberPipe } from './format-number.pipe';

describe('FormatNumberPipe', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      PrefrencesService
    ]
  }));

  it('create an instance', inject ([PrefrencesService], (preferences: PrefrencesService) => {
    const pipe = new FormatNumberPipe(preferences);
    expect(pipe).toBeTruthy();
  }));
});
