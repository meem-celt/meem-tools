import { TestBed, inject } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { ClickOutsideDirective } from './click-outside.directive';

describe('ClickOutsideDirective', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      ElementRef
    ]
  }));

  it('should create an instance', inject ([ElementRef], (_elementRef: ElementRef) => {
    const directive = new ClickOutsideDirective(_elementRef);
    expect(directive).toBeTruthy();
  }));
});
