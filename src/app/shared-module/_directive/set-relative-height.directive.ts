import { Directive, ElementRef, ViewChild } from '@angular/core';

@Directive({
  selector: '[setRelativeHeight]'
})
export class SetRelativeHeightDirective {
  constructor(private _elementRef: ElementRef) { }

  ngAfterViewInit() {
    // Check if datatable exists on page.
    setTimeout(() => {
      if (document.getElementById('datatable-wrapper')) {
        console.log('here 1');
        if (document.getElementsByClassName('empty-state')[0]) {
          this._elementRef.nativeElement.style.height = document.getElementById('datatable-wrapper').clientHeight + 'px';
        } else {
          let height = document.getElementsByClassName('datatable-footer')[0].clientHeight;
          this._elementRef.nativeElement.style.height = document.getElementById('datatable-wrapper').clientHeight - height + 'px';
        }
      } else if (document.getElementById('line-item-targeting-wrapper')) {
        console.log('here 2');
        this._elementRef.nativeElement.style.height = document.getElementById('line-item-targeting-wrapper').clientHeight + 'px';
      } else if (document.getElementById('goal-targeting-wrapper')) {
        this._elementRef.nativeElement.style.height = document.getElementById('line-item-targeting-wrapper').clientHeight + 'px';
      }
    }, 500);
  }
}
