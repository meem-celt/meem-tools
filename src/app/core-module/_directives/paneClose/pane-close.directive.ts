import { Directive, HostListener, ElementRef } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
@Directive({
  selector: '[appPaneClose]'
})
export class PaneCloseDirective {
  addButtonToggle: any;
  isCloseable: boolean;
  constructor(private el: ElementRef,
    private router: Router,
    private dataShare: DataShareService) {
      this.dataShare.getToggleAddState().subscribe((result) => {
        this.addButtonToggle = result['isOpened'];
      });
      this.dataShare.getToggleIsDirectiveClose().subscribe((result) => {
        this.isCloseable = result;
      });
      this.dataShare.getLineItemPane().subscribe((result) => {
        this.addButtonToggle = result['isOpened'];
      });
      this.dataShare.getGoalPane().subscribe((result) => {
        this.addButtonToggle = result['isOpened'];
      });
  }
  @HostListener('document:mousedown', ['$event'])
  onClick(event): void {
    if (this.el && !this.el.nativeElement.contains(event.target) && this.addButtonToggle &&  this.isCloseable) {
      this.dataShare.toggleAddState({'isOpened': false, 'activeURL': this.router.url});
      this.dataShare.toggleLineItemPane({'isOpened': false, 'activeURL': this.router.url, 'id': null});
      this.dataShare.toggleGoalPane({'isOpened': false, 'activeURL': this.router.url, 'id': null});
    }
  }
}
