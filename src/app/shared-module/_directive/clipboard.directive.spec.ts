import { TestBed, inject } from '@angular/core/testing';
import { ElementRef, Renderer2 } from '@angular/core';
import { ClipboardDirective } from './clipboard.directive';

describe('ClipboardDirective', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      ElementRef,
      Renderer2
    ]
  }));

  it('should create an instance', inject ([ElementRef, Renderer2], (cell: ElementRef, renderer: Renderer2) => {
    const directive = new ClipboardDirective(cell, renderer);
    expect(directive).toBeTruthy();
  }));
});
