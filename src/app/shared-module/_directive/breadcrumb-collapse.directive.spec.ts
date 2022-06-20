import { TestBed, inject } from '@angular/core/testing';
import { ElementRef, Renderer2 } from '@angular/core';
import { BreadcrumbCollapseDirective } from './breadcrumb-collapse.directive';

describe('BreadcrumbCollapseDirective', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      ElementRef,
      Renderer2
    ]
  }));

  it('should create an instance', inject ([ElementRef, Renderer2], (cell: ElementRef, renderer: Renderer2) => {
    const directive = new BreadcrumbCollapseDirective(cell, renderer);
    expect(directive).toBeTruthy();
  }));
});
