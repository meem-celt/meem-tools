import { Component, Output, EventEmitter, Input, SimpleChanges } from '@angular/core';
import { RevenueGraphService } from 'src/app/_services/revenue-graph.service';
@Component({
  selector: 'app-channels-revenue-graph',
  templateUrl: './channels-revenue-graph.component.html',
  styleUrls: ['./channels-revenue-graph.component.scss']
})
export class ChannelsRevenueGraphComponent {
  @Input() data: any;
  @Output() public action = new EventEmitter<string>();
  @Input() expand;
  constructor(private revenueGraphService: RevenueGraphService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue !== undefined) {
       this.revenueGraphService.drawChart(changes.data.currentValue, 'CR', this.expand);
    }
  }

  actionPerformed(string) {
    this.action.emit(string);
  }
}
