import { Directive, HostListener, ElementRef } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
@Directive({
  selector: '[appPaneClose]'
})
export class PaneCloseDirective {
  addButtonToggle: any;
  constructor(private el: ElementRef,
    private router: Router,
    private dataShare: DataShareService) {
      this.dataShare.gettoggleAddState().subscribe((result) => {
        this.addButtonToggle = result['isOpened'];
      });
  }
  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (this.el && !this.el.nativeElement.contains(event.target) && this.addButtonToggle) {
      this.dataShare.toggleAddState({'isOpened': false, 'activeURL': this.router.url});
    }
  }
}
