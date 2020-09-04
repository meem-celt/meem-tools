import { Directive, AfterViewChecked, Input } from '@angular/core';

@Directive({
  selector: '[appBottomHalf]'
})
export class BottomHalfDirective implements AfterViewChecked {
  @Input() extraLeft = 0;

  constructor() { }

  ngAfterViewChecked() {
    const bottomHalf = document.getElementsByClassName("bottom-half");
    const body = document.getElementsByTagName("body");
    if (bottomHalf.length > 0 && body.length > 0) {
      const sideNavSide = 70;
      const bottomHalfBound = bottomHalf[0].getBoundingClientRect();
      const bodyWidth = body[0].getBoundingClientRect().width - sideNavSide;
      let width = 0;
      let left = 0;

      if (bodyWidth > 1366 - sideNavSide) {
        width = bodyWidth;
      } else {
        width = 1366 - sideNavSide;
      }
      left = ((bodyWidth - bottomHalfBound.width) / 2);
      
      document.documentElement.style.setProperty('--bottomHalfWidth', width.toString().concat('px'));
      document.documentElement.style.setProperty('--bottomHalfLeft', '-'.concat(left.toString(), 'px'));
      
      const height = bottomHalf[0].getBoundingClientRect().height - 30;
      document.documentElement.style.setProperty('--datatableHeight', height.toString().concat('px'));
      if (bottomHalf[0].getBoundingClientRect().height <= 500) {
        const bottom = Math.round(height * 0.20);
        document.documentElement.style.setProperty('--datatableBottom', '-'.concat(bottom.toString(), 'px'));
      } else if (bottomHalf[0].getBoundingClientRect().height <= 540) {
        const bottom = Math.round(height * 0.20);
        document.documentElement.style.setProperty('--datatableBottom', '-'.concat(bottom.toString(), 'px'));
      } else {
        const bottom = Math.round(height * 0.12);
        document.documentElement.style.setProperty('--datatableBottom', '-'.concat(bottom.toString(), 'px'));
      }
    }
  }

}
