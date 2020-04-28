import { Component, Output, EventEmitter, Input, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { report_parameters, filters } from '../sales-metric.model';

@Component({
  selector: 'app-channels-revenue',
  templateUrl: './channels-revenue.component.html',
  styleUrls: ['./channels-revenue.component.scss']
})
export class ChannelsRevenueComponent{
  @Input() id;
  @Input() feild;
  @Input() revenueData;
  @Output() public expandGraph = new EventEmitter<boolean>();
  currentMonth;
  currentYear;
  expand: boolean = false;
  data = [];
  dataExpand: any;
  salesPersonMetric: report_parameters;
  filters: filters;
  currentMidDate = new Date();
  currenyFormat = 'CR';

  constructor(private service: ApiService, private dataShare: DataShareService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.id && changes.id.currentValue !== undefined) {
      this.filters = new filters();
      this.filters.field = this.feild;
      this.filters.value = this.id;
      this.salesPersonMetric = new report_parameters();
      this.salesPersonMetric.dimension_filters[0].filters[0] = this.filters;
      this.currentYear = this.dataShare.getCurrentMonthAndYear().currentYear;
      this.currentMonth = (this.dataShare.getCurrentMonthAndYear().currentMonth);
      this.getMonthlyRevenue();
    }
  }

  toggleExpand() {
    this.expand = !this.expand;
    this.expandGraph.emit(this.expand);
    this.getMonthlyRevenue();
  }

  getMonthlyRevenue() {
    const btwDate = this.dataShare.getDateRangeForSalesMetric(this.currentMidDate, this.expand);
    this.salesPersonMetric.date_range.start_date = btwDate['start_date'];
    this.salesPersonMetric.date_range.end_date = btwDate['end_date'];
    const jsonRequest = { "report_parameters": this.salesPersonMetric };
    this.service.getChannelsMonthlyRevenue(jsonRequest).subscribe(res => {
      if (res.length > 0) {
        this.data = this.dataShare.getRevenueData(res, btwDate);
      }
    });
  }
}
