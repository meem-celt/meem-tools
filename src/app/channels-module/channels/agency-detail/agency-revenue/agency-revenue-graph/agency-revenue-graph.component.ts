import { Component, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { RevenueGraphService } from 'src/app/_services/revenue-graph.service';

@Component({
  selector: 'app-agency-revenue-graph',
  templateUrl: './agency-revenue-graph.component.html',
  styleUrls: ['./agency-revenue-graph.component.scss']
})
export class AgencyRevenueGraphComponent {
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
