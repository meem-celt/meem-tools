import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-datatable-chart',
  templateUrl: './datatable-chart.component.html',
  styleUrls: ['./datatable-chart.component.scss']
})
export class DatatableChartComponent implements OnInit {
  @Input() currentTab;
  @Input() externalData;
  @Output() public expandTable = new EventEmitter<Boolean>();
  pageId;
  chartType;
  private routeSub: Subscription;
  constructor(private apiService: ApiService,
    private route: ActivatedRoute ) { }

  ngOnChanges(changes: SimpleChanges) { }

  ngOnInit(): void {
    this.routeSub = this.route.params.subscribe(params => {
      this.pageId = params['id'];
      if (this.pageId) {
        this.getChartType(this.pageId);
      }
    });
  }

  getChartType(pageId) {
    if(this.currentTab && this.currentTab.uiElement) {
      this.chartType = this.currentTab.uiElement;
    }
  }

}
