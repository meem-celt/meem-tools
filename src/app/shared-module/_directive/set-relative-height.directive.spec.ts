import { TestBed, inject } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { SetRelativeHeightDirective } from './set-relative-height.directive';

describe('SetRelativeHeightDirective', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      ElementRef,
      DataShareService
    ]
  }));

  it('should create an instance', inject ([ElementRef], (cell: ElementRef, dataShare: DataShareService) => {
    const directive = new SetRelativeHeightDirective(cell, dataShare);
    expect(directive).toBeTruthy();
  }));
});
