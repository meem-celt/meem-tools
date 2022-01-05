import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-grid-container',
  templateUrl: './grid-container.component.html',
  styleUrls: ['./grid-container.component.scss']
})
export class GridContainerComponent implements OnInit, OnChanges {
  @Input() data_dict: any;
  @Input() metaCountDisplay: number;

  constructor() { }


  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.metaCountDisplay && changes.metaCountDisplay.currentValue) {
      document.documentElement.style.setProperty('--grid_columns_count', changes.metaCountDisplay.currentValue);
      document.documentElement.style.getPropertyValue("--grid_columns_count")
    }
  }

  ngOnInit(): void {
  }

}
