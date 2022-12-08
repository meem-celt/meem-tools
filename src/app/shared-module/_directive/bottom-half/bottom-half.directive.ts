import { Directive, AfterViewChecked } from '@angular/core';

@Directive({
  selector: '[appBottomHalf]'
})
export class BottomHalfDirective implements AfterViewChecked {
  sticky = false;

  ngAfterViewChecked(): void {
    const topHalf = document.getElementsByClassName("top-half");
    if (topHalf.length) {
      const topHalfBound = topHalf[0].getBoundingClientRect();
      document.documentElement.style.setProperty('--backgroundImageHeight', (topHalfBound.height + 255).toString().concat('px'));
    }
  }
}
