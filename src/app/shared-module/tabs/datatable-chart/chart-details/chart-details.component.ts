import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-chart-details',
  templateUrl: './chart-details.component.html',
  styleUrls: ['./chart-details.component.scss']
})
export class ChartDetailsComponent implements OnInit, OnChanges {
  @Input() currentTab;
  @Input() chartTab;
  extraKeyMapping;
  constructor(private apiService: ApiService ) { }

  ngOnChanges(changes: SimpleChanges) {
    if(changes && changes.currentTab && changes.currentTab.currentValue !== undefined) {
      if(this.currentTab.meta && this.currentTab.meta['extraKeyMapping']) {
        this.extraKeyMapping = this.currentTab.meta['extraKeyMapping'];
      }
    }
  }

  ngOnInit(): void {
  }

}
