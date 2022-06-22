import { Directive, ElementRef, AfterViewInit, Renderer2, Input } from '@angular/core';

@Directive({
  selector: '[dropdownDirection]',
})
export class DropdownDirectionDirective implements AfterViewInit {
  @Input() extraHeight: number = 0;

  constructor(private el: ElementRef, private renderer: Renderer2) {
  }

  ngAfterViewInit(): void {
      const elHeight = this.el.nativeElement.clientHeight;
      const elPosition = this.el.nativeElement.getBoundingClientRect();
      if (window.innerHeight < elHeight + elPosition.top + this.extraHeight) {
        this.renderer.setStyle(this.el.nativeElement, 'bottom', 0);
      }
  }
}