import { TestBed, inject } from '@angular/core/testing';
import { ElementRef, Renderer2 } from '@angular/core';
import { FieldFocusDirective } from './field-focus.directive';

describe('FieldFocusDirective', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      ElementRef,
      Renderer2
    ]
  }));

  it('should create an instance', inject ([ElementRef, Renderer2], (cell: ElementRef, renderer: Renderer2) => {
    const directive = new FieldFocusDirective(cell, renderer);
    expect(directive).toBeTruthy();
  }));
});
