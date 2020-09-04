import { Directive, AfterViewChecked, Input } from '@angular/core';

@Directive({
  selector: '[appBottomHalf]'
})
export class BottomHalfDirective implements AfterViewChecked {
  @Input() extraLeft = 6;

  constructor() { }

  ngAfterViewChecked() {
    const bottomHalf = document.getElementsByClassName("bottom-half");
    if (bottomHalf.length > 0) {
      const sideNavSide = 70;
      let width = 0;
      let buffer = 0;
      let left = 0;
      if (window.innerWidth > 1366) {
        width = window.innerWidth;
        width = width - sideNavSide;
        left = bottomHalf[0].getBoundingClientRect().left - sideNavSide + this.extraLeft;
      } else {
        width = 1366 - sideNavSide;
        buffer = -7;
        left = ((width - bottomHalf[0].clientWidth) / 2) + buffer;
      }
      document.documentElement.style.setProperty('--bottomHalfWidth', width.toString().concat('px'));
      document.documentElement.style.setProperty('--bottomHalfLeft', '-'.concat(left.toString(), 'px'));
      const height = bottomHalf[0].getBoundingClientRect().height - 30;
      document.documentElement.style.setProperty('--datatableHeight', height.toString().concat('px'));
      if (bottomHalf[0].getBoundingClientRect().height <= 500) {
        document.documentElement.style.setProperty('--datatableBottom', '-90px');
      } else if (bottomHalf[0].getBoundingClientRect().height <= 550) {
        document.documentElement.style.setProperty('--datatableBottom', '-85px');
      } else {
        document.documentElement.style.setProperty('--datatableBottom', '-75px');
      }
    }
  }

}
