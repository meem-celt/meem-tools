import { Component, Input, OnInit } from '@angular/core';
import { topHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
@Component({
  selector: 'app-metadata',
  templateUrl: './metadata.component.html',
  styleUrls: ['./metadata.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class MetadataComponent implements OnInit {
  @Input() metaData: any;
  @Input() expandRevenue: any;
  @Input() metaLoaded: any;
  @Input() count: number;
  @Input() end: number;
  constructor() {
   }
  ngOnInit(): void {
    document.documentElement.style.setProperty('--cards-columns-count', '3');
  }

  ngOnChanges() {
    if (this.count === 0) {
      this.count = this.metaData.length;
    }
  }
}
