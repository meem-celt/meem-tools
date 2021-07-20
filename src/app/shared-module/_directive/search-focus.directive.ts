import { Directive, ElementRef, AfterViewInit } from '@angular/core';

@Directive({
  selector: '[searchFocus]'
})
export class SearchFocusDirective implements AfterViewInit {
  constructor(private cell: ElementRef) { }

  ngAfterViewInit() {
    this.cell.nativeElement.focus();
  }
}
