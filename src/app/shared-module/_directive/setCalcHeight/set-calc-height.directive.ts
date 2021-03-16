import { AfterViewInit, Directive, ElementRef, Input, OnChanges, SimpleChanges, TemplateRef } from '@angular/core';

@Directive({
  selector: '[setCalcHeight]'
})
export class SetCalcHeightDirective implements AfterViewInit, OnChanges {
  @Input() element;

  constructor(private _elementRef: ElementRef) { }

  ngAfterViewInit() {
    console.log(this._elementRef);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.element && changes.element.currentValue) {
      console.log(changes.element.currentValue);
    }
  }

}
