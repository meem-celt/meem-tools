import { Directive, AfterViewChecked } from '@angular/core';

@Directive({
  selector: '[appBottomHalf]'
})
export class BottomHalfDirective implements AfterViewChecked {
  constructor() { }

  ngAfterViewChecked() {
    const topHalf = document.getElementsByClassName("top-half");
    if (topHalf.length > 0) {
      const topHalfBound = topHalf[0].getBoundingClientRect();
      document.documentElement.style.setProperty('--backgroundImageHeight', (topHalfBound.height + 200).toString().concat('px'));
    } else {
      document.documentElement.style.setProperty('--backgroundImageHeight', "200px");
    }
  }
}
