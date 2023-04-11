import { Directive, ElementRef } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Directive({
  selector: '[setRelativeHeight]'
})
export class SetRelativeHeightDirective {
  loop_counter = 0;

  constructor(private _elementRef: ElementRef, private dataShare: DataShareService) { }

  ngAfterViewInit() {
    this.dataShare.getDataTableExpanded().subscribe(result => {
      if (this.loop_counter != 0) {
        this.loop_counter = 0;
      } else {
        this.setRelativeHeight();
      }
    });
    this._elementRef.nativeElement.style.height = "440px";
  }

  setRelativeHeight() {
    if (document.getElementById('revenue-drilldown')) {
      this._elementRef.nativeElement.style.height = (document.getElementById('revenue-drilldown').clientHeight) + 'px';
      if (document.getElementsByClassName('empty-state') && Array.from(document.getElementsByClassName('empty-state')).length) {
        this._elementRef.nativeElement.style.height = (document.getElementById('revenue-drilldown').clientHeight) + 'px';
      } else {
        if (document.getElementsByClassName('datatable-footer') && document.getElementsByClassName('datatable-footer').length > 0) {
          let height = document.getElementsByClassName('datatable-footer')[0].clientHeight + 12;
          this._elementRef.nativeElement.style.height = document.getElementById('revenue-drilldown').clientHeight - height + 'px';
        }
      }
    } else if (document.getElementById('ticket-detail')) {
      if (document.getElementsByClassName('datatable-footer').length > 0) {
        this._elementRef.nativeElement.style.height = (document.getElementById('ticket-detail').clientHeight - 67) + 'px';
      } else {
        this._elementRef.nativeElement.style.height = (document.getElementById('ticket-detail').clientHeight) + 'px';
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
    } else if (document.getElementById('line-item-targeting-wrapper')) {
      this._elementRef.nativeElement.style.height = document.getElementById('line-item-targeting-wrapper').clientHeight + 'px';
    } else if (document.getElementById('datatable-documents-wrapper')) {
      this._elementRef.nativeElement.style.height = document.getElementById('datatable-documents-wrapper').clientHeight + 'px';
    } else if (document.getElementById('goal-targeting-wrapper')) {
      this._elementRef.nativeElement.style.height = document.getElementById('goal-targeting-wrapper').clientHeight + 'px';
    } else if (Array.from(document.getElementsByClassName('datatable')).length && !document.getElementById('revenue-drilldown') && !document.getElementById('tickets')) {
      if (Array.from(document.getElementsByClassName('empty-state')).length) {
        this._elementRef.nativeElement.style.height = document.getElementsByClassName('datatable')[0].clientHeight + document.getElementsByClassName('empty-state')[0].clientHeight + 'px';
      } else {
        if (document.getElementsByClassName('datatable-footer').length > 0) {
          let height = document.getElementsByClassName('datatable-footer')[0].clientHeight + 12;
          this._elementRef.nativeElement.style.height = document.getElementsByClassName('datatable')[0].clientHeight - height + 'px';
        }
      }
    }
    this.loop_counter++;
    // Run the loop for 10 seconds.
    if (this.loop_counter < 11) {
      setTimeout(() => {
        this.setRelativeHeight();
      }, 500);
    } else {
      this.loop_counter = 0;
    }
  }
}