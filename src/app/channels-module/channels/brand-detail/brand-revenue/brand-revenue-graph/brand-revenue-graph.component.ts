import { Component, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { RevenueGraphService } from 'src/app/_services/revenue-graph.service';


@Component({
  selector: 'app-brand-revenue-graph',
  templateUrl: './brand-revenue-graph.component.html',
  styleUrls: ['./brand-revenue-graph.component.scss']
})
export class BrandRevenueGraphComponent {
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
