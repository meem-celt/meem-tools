import { TestBed, inject } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { PaneCloseDirective } from './pane-close.directive';

describe('PaneCloseDirective', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      ElementRef,
      DataShareService,
      Router
    ]
  }));

  it('should create an instance', inject ([ElementRef, DataShareService, Router], (el: ElementRef, router: Router, dataShare: DataShareService) => {
    const directive = new PaneCloseDirective(el, router, dataShare);
    expect(directive).toBeTruthy();
  }));
});
