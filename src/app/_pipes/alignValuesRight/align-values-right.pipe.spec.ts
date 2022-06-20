import { Renderer2 } from '@angular/core';
import { TestBed, inject } from '@angular/core/testing';import { AlignValuesRightPipe } from './align-values-right.pipe';

describe('AlignValuesRightPipe', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      Renderer2
    ]
  }));

  it('create an instance',inject ([Renderer2], (renderer: Renderer2) => {
    const pipe = new AlignValuesRightPipe(renderer);
    expect(pipe).toBeTruthy();
  }));
});
