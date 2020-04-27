import { Component, OnInit, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { RevenueGraphService } from 'src/app/_services/revenue-graph.service';

@Component({
  selector: 'app-advertiser-revenue-graph',
  templateUrl: './advertiser-revenue-graph.component.html',
  styleUrls: ['./advertiser-revenue-graph.component.scss']
})
export class AdvertiserRevenueGraphComponent {
  @Input() data: any;
  @Output() public action = new EventEmitter<string>();
  constructor(private revenueGraphService: RevenueGraphService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue !== undefined) {
       this.revenueGraphService.drawChart(changes.data.currentValue, 'CR');
    }
  }

  actionPerformed(string) {
    this.action.emit(string);
  }

}
