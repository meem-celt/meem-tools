import { Directive, ElementRef } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Directive({
  selector: '[setRelativeHeight]'
})
export class SetRelativeHeightDirective {
  constructor(private _elementRef: ElementRef, private dataShare: DataShareService) {
    // this.dataShare.getTabChanged().subscribe(result => {
    //   this.setRelativeHeight();
    // })
  }

  ngAfterViewInit() {
  }

  setRelativeHeight() {
    let loop = setInterval(() => {
      let loop_counter = 0;
      if (Array.from(document.getElementsByClassName('datatable')).length) {
        if (Array.from(document.getElementsByClassName('empty-state')).length) {
          this._elementRef.nativeElement.style.height = document.getElementsByClassName('datatable')[0].clientHeight + document.getElementsByClassName('empty-state')[0].clientHeight + 'px';
        } else {
          let height = document.getElementsByClassName('datatable-footer')[0].clientHeight;
          this._elementRef.nativeElement.style.height = document.getElementsByClassName('datatable')[0].clientHeight - height + 'px';
        }
      } else if (document.getElementById('summary-pane-wrapper')) {
        this._elementRef.nativeElement.style.height = document.getElementById('summary-pane-wrapper').clientHeight + 'px';
      }
      // Run the loop for 5 seconds.
      if (loop_counter >= 10) {
        clearInterval(loop);
      }
    }, 500);
  }
}