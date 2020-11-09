import { Directive, ElementRef, Renderer2, HostListener, HostBinding } from '@angular/core';

@Directive({
  selector: '[appFieldFocus]'
})
export class FieldFocusDirective {
  primary_blue_color = '#228cff';
  className = 'field-focus';
  tooltip: HTMLElement;
  constructor(private cell: ElementRef, private renderer: Renderer2) { }


  ngAfterViewInit() {
    setTimeout(() => {

    }, 50);
  }

  @HostListener('focus', ['$event']) onFocus(e) {
    if (e) {
      this.renderer.addClass(this.cell.nativeElement, this.className)
      if (this.cell.nativeElement.nextSibling) {
        this.renderer.addClass(this.cell.nativeElement.nextSibling, this.className)
      }
      if (this.cell.nativeElement.previousSibling.children) {
        this.renderer.addClass(this.cell.nativeElement.previousSibling.children[0], this.className)
      }
    }
  }

  @HostListener("blur") onBlur() {
    this.renderer.removeClass(this.cell.nativeElement, this.className)
    if (this.cell.nativeElement.nextSibling) {
      this.renderer.removeClass(this.cell.nativeElement.nextSibling, this.className)
    }
    if (this.cell.nativeElement.previousSibling.children) {
      this.renderer.removeClass(this.cell.nativeElement.previousSibling.children[0], this.className)
    }
  }
}
