import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, ElementRef, ViewChild } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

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
  @Input() position: string;
  @Input() vertical: boolean = false;
  @Input() icons: Array<string>;
  @Input() activeTabIndex = 0;
  @Input() submitForm: boolean;
  @ViewChild('paneTab', { read: ElementRef }) public paneTab: ElementRef<any>;
  leftScrollEnds = true;
  rightScrollEnds = false;

  constructor(private utilService: UtilsService,
    private dataShare: DataShareService) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.reset) {
      this.activeTabIndex = 0;
    }
  }

  change(tab: number) {
    if (this.tabs?.[tab]?.meta?.['isShowDialogBeforeSwitch']) {
      this.showModalBeforeSwitchingTabs(this.tabs[0].meta['isShowDialogBeforeSwitch'], tab);
    } else {
      if (this.submitForm) {
        this.changeTab.emit(tab);
      } else {
        this.activeTabIndex = tab;
        this.changeTab.emit(tab);
      }
    }
  }

  scrollRight() {
    const width = this.paneTab.nativeElement.offsetWidth ? this.paneTab.nativeElement.offsetWidth : 100;
    this.paneTab.nativeElement.scrollTo({ left: (this.paneTab.nativeElement.scrollLeft + width), behavior: 'smooth' });
    this.leftScrollEnds = false;
    if (this.paneTab.nativeElement.offsetWidth + (this.paneTab.nativeElement.scrollLeft + width) >= this.paneTab.nativeElement.scrollWidth) {
      this.rightScrollEnds = true;
    }
  }

  scrollLeft() {
    const width = this.paneTab.nativeElement.offsetWidth ? this.paneTab.nativeElement.offsetWidth : 100;
    this.paneTab.nativeElement.scrollTo({ left: (this.paneTab.nativeElement.scrollLeft - width), behavior: 'smooth' });
    this.rightScrollEnds = false;
    if ((this.paneTab.nativeElement.scrollLeft -width) <= 0) {
      this.leftScrollEnds = true;
    }
  }

  isOverflown() {
    if(this.paneTab?.nativeElement) {
      return this.paneTab.nativeElement.scrollWidth > this.paneTab.nativeElement.clientWidth;
    }
  }

  async showModalBeforeSwitchingTabs(dialogMeta, tab) {
    this.utilService.showDialogBox(dialogMeta).subscribe((res: any) => {
      if (res) {
        this.dataShare.closeDialogBox();
        this.activeTabIndex = tab;
        this.changeTab.emit(tab);
      }
    });
  }
}