import { Directive, ElementRef, Renderer2, HostListener, AfterViewInit } from '@angular/core';

@Directive({
  selector: '[appFieldFocus]'
})
export class FieldFocusDirective implements AfterViewInit {
  primary_blue_color = '#228cff';
  className = 'field-focus';
  tooltip: HTMLElement;
  constructor(private cell: ElementRef, private renderer: Renderer2) { }

  @HostListener('focus', ['$event']) onFocus(e) {
    if (e) {
      this.renderer.addClass(this.cell.nativeElement, this.className);
      if (this.cell.nativeElement.nextElementSibling) {
        if(this.cell.nativeElement.nextElementSibling.className && this.cell.nativeElement.nextElementSibling.className.includes('input-group-btn')) {
          this.renderer.addClass(this.cell.nativeElement.nextElementSibling, this.className)
        }
      }
      if (this.cell.nativeElement.previousElementSibling && this.cell.nativeElement.previousElementSibling.children) {
        this.renderer.addClass(this.cell.nativeElement.previousElementSibling.children[0], this.className)
      }
    }
  }

  @HostListener("blur") onBlur() {
    this.renderer.removeClass(this.cell.nativeElement, this.className)
    if (this.cell.nativeElement.nextElementSibling) {
      this.renderer.removeClass(this.cell.nativeElement.nextElementSibling, this.className)
    }
    if (this.cell.nativeElement.previousElementSibling && this.cell.nativeElement.previousElementSibling.children) {
      this.renderer.removeClass(this.cell.nativeElement.previousElementSibling.children[0], this.className)
    }
  }

  ngAfterViewInit() {
    this.cell.nativeElement.focus();
  }
}
