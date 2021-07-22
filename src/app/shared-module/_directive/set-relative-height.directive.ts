import { Directive, ElementRef } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Directive({
  selector: '[setRelativeHeight]'
})
export class SetRelativeHeightDirective {
  constructor(private _elementRef: ElementRef, private dataShare: DataShareService) {
    this.dataShare.getTabChanged().subscribe(result => {
      this.setRelativeHeight();
    });
    this.dataShare.getDataTableExpanded().subscribe(resuult => {
      this.setRelativeHeight();
    });
  }

  ngAfterViewInit() {
      this._elementRef.nativeElement.style.height = "440px";
  }

  setRelativeHeight() {
    let loop_counter = 0;
    let loop = setInterval(() => {
      if (Array.from(document.getElementsByClassName('datatable')).length && !document.getElementById('revenue-drilldown') && !document.getElementById('tickets')) {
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
      } else if (document.getElementById('datatable-documents-wrapper')) {
        this._elementRef.nativeElement.style.height = document.getElementById('datatable-documents-wrapper').clientHeight + 'px';
      } else if (document.getElementById('goal-targeting-wrapper')) {
        this._elementRef.nativeElement.style.height = document.getElementById('goal-targeting-wrapper').clientHeight + 'px';
      } else if (document.getElementById('revenue-drilldown')) {
        this._elementRef.nativeElement.style.height = (document.getElementById('revenue-drilldown').clientHeight) + 'px';
        if (document.getElementsByClassName('empty-state') && Array.from(document.getElementsByClassName('empty-state')).length) {
          this._elementRef.nativeElement.style.height = (document.getElementById('revenue-drilldown').clientHeight) + 'px';
        } else {
          if (document.getElementsByClassName('datatable-footer') && document.getElementsByClassName('datatable-footer').length > 0) {
            let height = document.getElementsByClassName('datatable-footer')[0].clientHeight + 12;
            this._elementRef.nativeElement.style.height = document.getElementById('revenue-drilldown').clientHeight - height + 'px';
          }
        }
      } else if (document.getElementById('tickets')) {
        this._elementRef.nativeElement.style.height = (document.getElementById('tickets').clientHeight) + 'px';
        if (document.getElementsByClassName('empty-state') && Array.from(document.getElementsByClassName('empty-state')).length) {
          this._elementRef.nativeElement.style.height = (document.getElementById('tickets').clientHeight) + 'px';
        } else {
          if (document.getElementsByClassName('datatable-footer') && document.getElementsByClassName('datatable-footer').length > 0) {
            let height = document.getElementsByClassName('datatable-footer')[0].clientHeight + 12;
            this._elementRef.nativeElement.style.height = document.getElementById('tickets').clientHeight - height + 'px';
          }
        }
      } else if (document.getElementById('ticket-detail')) {
        this._elementRef.nativeElement.style.height = (document.getElementById('ticket-detail').clientHeight) + 'px';
      }
      // Run the loop for 10 seconds.
      if (loop_counter >= 20) {
        clearInterval(loop);
      }
      loop_counter = loop_counter + 1;
    }, 500);
  }
}