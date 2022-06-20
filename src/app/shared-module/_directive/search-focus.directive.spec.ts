import { TestBed, inject } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { SearchFocusDirective } from './search-focus.directive';

describe('SearchFocusDirective', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      ElementRef
    ]
  }));

  it('should create an instance', inject ([ElementRef], (cell: ElementRef) => {
    const directive = new SearchFocusDirective(cell);
    expect(directive).toBeTruthy();
  }));
});
