import { TestBed, inject } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { StatusHTMLPipe } from './status-html.pipe';

describe('StatusHTMLPipe', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      DomSanitizer,
      PrefrencesService
    ]
  }));

  it('create an instance', inject ([DomSanitizer], (sanitized: DomSanitizer, preference: PrefrencesService) => {
    const pipe = new StatusHTMLPipe(sanitized, preference);
    expect(pipe).toBeTruthy();
  }));
});
