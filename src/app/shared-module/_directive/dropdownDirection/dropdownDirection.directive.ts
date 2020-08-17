import { Directive, ElementRef, AfterViewInit, Renderer2 } from '@angular/core';

@Directive({
  selector: '[dropdownDirection]',
})
export class DropdownDirectionDirective implements AfterViewInit {

  constructor(private el: ElementRef, private renderer: Renderer2) {
  }

  ngAfterViewInit(): void {
      const elHeight = this.el.nativeElement.clientHeight;
      const elPosition = this.el.nativeElement.getBoundingClientRect();
      if (window.innerHeight < elHeight + elPosition.top) {
        console.log("showUp");
        this.renderer.setStyle(this.el.nativeElement, 'bottom', 0);
      }
  }
}