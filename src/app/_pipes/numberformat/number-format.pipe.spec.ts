import { TestBed, inject } from '@angular/core/testing';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormatPipe } from './number-format.pipe';

describe('NumberFormatPipe', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      PrefrencesService
    ]
  }));

  it('create an instance', inject ([PrefrencesService], (preferences: PrefrencesService) => {
    const pipe = new NumberFormatPipe(preferences);
    expect(pipe).toBeTruthy();
  }));
});
