import { Directive, AfterViewChecked, HostListener } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Directive({
  selector: '[appBottomHalf]'
})
export class BottomHalfDirective implements AfterViewChecked {
  sticky = false;
  constructor() { }

  ngAfterViewChecked() {
    const topHalf = document.getElementsByClassName("top-half");
    if (topHalf.length > 0) {
      const topHalfBound = topHalf[0].getBoundingClientRect();
      if (this.sticky) {
        document.documentElement.style.setProperty('--backgroundImageHeight', (topHalfBound.height + 255).toString().concat('px'));
      } else {
        document.documentElement.style.setProperty('--backgroundImageHeight', (topHalfBound.height + 200).toString().concat('px'));
      }
    } else {
      if (this.sticky) {
        document.documentElement.style.setProperty('--backgroundImageHeight', "255px");
      } else {
        document.documentElement.style.setProperty('--backgroundImageHeight', "200px");
      }
    }
  }

  @HostListener("window:scroll", [])
  onWindowScroll() {
    this.sticky = window.pageYOffset >= 20;
  }
}
