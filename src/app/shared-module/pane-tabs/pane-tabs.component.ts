import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, ElementRef, ViewChild } from '@angular/core';

@Component({
  selector: 'app-pane-tabs',
  templateUrl: './pane-tabs.component.html',
  styleUrls: ['./pane-tabs.component.scss']
})
export class PaneTabsComponent implements OnChanges {
  @Output() changeTab = new EventEmitter<number>();
  @Input() tabs: Array<any>;
  @Input() count: Array<number>;
  @Input() isValid: Array<boolean>;
  @Input() reset: any;
  @Input() darkMode: boolean;
  @Input() small: boolean;
  activeTabIndex = 0;

  @ViewChild('widgetsContent1', { read: ElementRef }) public widgetsContent1: ElementRef<any>;
  leftScrollEnds = false;
  rightScrollEnds = false;

  constructor() { }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.reset) {
      this.activeTabIndex = 0;
    }
  }

  change(tab: number) {
    this.activeTabIndex = tab;
    this.changeTab.emit(tab);
  }

  scrollRight() {
    this.widgetsContent1.nativeElement.scrollTo({ left: (this.widgetsContent1.nativeElement.scrollLeft + 150), behavior: 'smooth' });
    if (this.widgetsContent1.nativeElement.offsetWidth + this.widgetsContent1.nativeElement.scrollLeft >= this.widgetsContent1.nativeElement.scrollWidth) {
      this.rightScrollEnds = true;
    } else {
      this.leftScrollEnds = false;
    }
  }

  scrollLeft() {
    this.widgetsContent1.nativeElement.scrollTo({ left: (this.widgetsContent1.nativeElement.scrollLeft - 150), behavior: 'smooth' });
    if (this.widgetsContent1.nativeElement.scrollLeft === 0) {
      this.leftScrollEnds = true;
    } else {
      this.rightScrollEnds = false;
    }
  }
}
