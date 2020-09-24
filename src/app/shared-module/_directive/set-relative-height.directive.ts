import { Directive, ElementRef } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Directive({
  selector: '[setRelativeHeight]'
})
export class SetRelativeHeightDirective {
  constructor(private _elementRef: ElementRef, private dataShare: DataShareService) {
    this.dataShare.getTabChanged().subscribe(result => {
      this.setRelativeHeight();
    })
  }

  ngAfterViewInit() {
      this._elementRef.nativeElement.style.height = "440px";
  }

  setRelativeHeight() {
    let loop = setInterval(() => {
      let loop_counter = 0;
      if (Array.from(document.getElementsByClassName('datatable')).length) {
        if (Array.from(document.getElementsByClassName('empty-state')).length) {
          this._elementRef.nativeElement.style.height = document.getElementsByClassName('datatable')[0].clientHeight + document.getElementsByClassName('empty-state')[0].clientHeight + 'px';
        } else {
          if (document.getElementsByClassName('datatable-footer').length > 0) {
            let height = document.getElementsByClassName('datatable-footer')[0].clientHeight + 12;
            this._elementRef.nativeElement.style.height = document.getElementsByClassName('datatable')[0].clientHeight - height + 'px';
          }
        }
      } else if (document.getElementById('line-item-targeting-wrapper')) {
        this._elementRef.nativeElement.style.height = document.getElementById('line-item-targeting-wrapper').clientHeight + 'px';
      } else if (document.getElementById('goal-targeting-wrapper')) {
        this._elementRef.nativeElement.style.height = document.getElementById('goal-targeting-wrapper').clientHeight + 'px';
      }

      // Run the loop for 10 seconds.
      if (loop_counter >= 20) {
        clearInterval(loop);
      }
    }, 500);
  }
}