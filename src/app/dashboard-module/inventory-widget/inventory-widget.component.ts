import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../_services/api.service';
import {
  IChartistData,
  IPieChartOptions,
} from 'chartist';
import { ChartType } from 'ng-chartist';
import ChartistFillDonut from 'chartist-plugin-fill-donut';

@Component({
  selector: 'app-inventory-widget',
  templateUrl: './inventory-widget.component.html',
  styleUrls: ['./inventory-widget.component.scss']
})
export class InventoryWidgetComponent implements OnInit {

  type: ChartType = 'Pie';
  resultArrived: boolean = false;

  inventory__sum = 0;
  unfilled__sum = 0;
  total__sum = 0;
  params = {
    'report_parameters': {
      'date_range': {
        'start_date': '2020-07-01',
        'end_date': '2020-07-28'
      },
      'metrics': [
        'inventory',
        'unfilled'
      ]
    }
  }

  inventoryWidgetData: IChartistData = { series: [], labels: [] };
  inventoryWidgetOptions: IPieChartOptions = {
    showLabel: false,
    donut: true,
    height: '114px',
    donutWidth: 12,
    donutSolid: true,
    plugins: [
      ChartistFillDonut({
        items: [
          {
            content: '<h3 class="w-color">' + this.total__sum + '</h3>'
          }]
      })
    ],
  };

  constructor(private apiService: ApiService) {
    this.getData();
  }

  getData() {
    this.resultArrived = false;
    this.inventoryWidgetData.series = [];
    this.inventoryWidgetData.labels = [];
    this.apiService.getInventoryWidgetMetrics(this.params).subscribe(result => {
      this.inventoryWidgetData.series = [
        { 'name': 'filled inventory', data: result.inventory__sum },
        { 'name': 'unfilled inventory', data: result.unfilled__sum }
      ]
      this.inventory__sum = result.inventory__sum;
      this.unfilled__sum = result.unfilled__sum;
      this.total__sum = this.inventory__sum + this.unfilled__sum;
      this.resultArrived = true;
    })
  }

  ngOnInit() { }
}