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
    const top_bottom_half = document.getElementsByClassName("top-bottom-half");
    if (topHalf.length > 0) {
      const topHalfBound = topHalf[0].getBoundingClientRect();
      document.documentElement.style.setProperty('--backgroundImageHeight', (topHalfBound.height + 255).toString().concat('px'));
    } else if(top_bottom_half) {
      document.documentElement.style.setProperty('--backgroundImageHeight', "460px");
    } else {
      document.documentElement.style.setProperty('--backgroundImageHeight', "255px");
    }
  }
}
