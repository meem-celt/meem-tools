import { TestBed, inject } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser'
import { IconHtmlPipe } from './icon-html.pipe';

describe('IconHtmlPipe', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      DomSanitizer
    ]
  }));

  it('create an instance', inject ([DomSanitizer], (sanitized: DomSanitizer) => {
    const pipe = new IconHtmlPipe(sanitized);
    expect(pipe).toBeTruthy();
  }));
});
