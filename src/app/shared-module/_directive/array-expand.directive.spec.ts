import { ElementRef, Renderer2 } from '@angular/core';
import { TestBed, inject } from '@angular/core/testing';
import { ArrayExpandDirective } from './array-expand.directive';

describe('ArrayExpandDirective', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      ElementRef,
      Renderer2
    ]
  }));

  it('should create an instance', inject ([ElementRef, Renderer2], (cell: ElementRef, renderer: Renderer2) => {
    const directive = new ArrayExpandDirective(cell, renderer);
    expect(directive).toBeTruthy();
  }));
});
