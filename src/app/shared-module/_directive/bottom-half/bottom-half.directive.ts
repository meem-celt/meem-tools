import { Directive, AfterViewChecked } from '@angular/core';

@Directive({
  selector: '[appBottomHalf]'
})
export class BottomHalfDirective implements AfterViewChecked {

  constructor() { }

  ngAfterViewChecked() {
    const bottomHalf = document.getElementsByClassName("bottom-half");
    if (bottomHalf.length > 0) {
      const sideNavSide = 70;
      let width = 0;
      if (window.innerWidth > 1366) {
        width = window.innerWidth;
        width = width - sideNavSide - 6;
      } else {
        width = 1366 - sideNavSide;
      }
      const left = (width - bottomHalf[0].clientWidth) / 2;
      document.documentElement.style.setProperty('--bottomHalfWidth', width.toString().concat('px'));
      document.documentElement.style.setProperty('--bottomHalfLeft', '-'.concat(left.toString(), 'px'));
      
    }
  }

}
