import { Directive, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[ngxOtpPattern]',
})
export class PatternDirective {
  @Input('ngxOtpPattern') pattern: RegExp;
  allowedKeys = [
    'Backspace',
    'ArrowLeft',
    'ArrowRight',
    'Escape',
    'Tab',
    'Enter'
  ]; // allowed keys apart from numeric characters

  @HostListener('keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {
    if (
      this.allowedKeys.includes(e.key) ||
      (e.key === 'a' && (e.ctrlKey || e.metaKey)) || // Allow: Ctrl+A
      (e.key === 'c' && (e.ctrlKey || e.metaKey)) || // Allow: Ctrl+C
      (e.key === 'v' && (e.ctrlKey || e.metaKey)) || // Allow: Ctrl+V
      (e.key === 'x' && (e.ctrlKey || e.metaKey)) // Allow: Ctrl+X
    ) {
      return; // let it happen, don't do anything
    } else if (!this.pattern.test(e.key)) {
      e.preventDefault();
    }
  }
}
