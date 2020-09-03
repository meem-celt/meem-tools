import { Component, Input, OnChanges, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-goal-metadata',
  templateUrl: './goal-metadata.component.html',
  styleUrls: ['./goal-metadata.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class GoalMetadataComponent implements OnChanges {
  @Output() public expandEvent = new EventEmitter<Boolean>();
  @Output() public elementCount = new EventEmitter<number>();
  @Input() metaData;
  @Input() count;
  end = 11;
  expandMetaData = false;

  constructor() {
      document.documentElement.style.setProperty('--cards-columns-count', '4');
    }

  ngOnChanges(change: SimpleChanges) {
    if (change.metaData.currentValue) {
      this.metaData = change.metaData.currentValue;
      this.count = this.metaData.length;
    }
  }

  expandView(event) {
    this.expandMetaData = !this.expandMetaData;
    if (!this.expandMetaData) {
      document.documentElement.style.setProperty('--cards-columns-count', '4');
    }
    this.expandEvent.emit(this.expandMetaData);
    this.elementCount.emit(this.count);
    if (this.metaData) {
      if (this.expandMetaData) {
        if (this.count >= 12 && this.count <= 14) {
          this.end = 14;
        }
        else if (this.count >= 15 && this.count <= 17) {
          this.end = 17;
        }
        else if (this.count >= 18 && this.count <= 20) {
          this.end = 20;
        }
        else if (this.count >= 21 && this.count <= 23) {
          this.end = 23;
        }
      } else {
        this.end = 11;
      }
    }
  }
}