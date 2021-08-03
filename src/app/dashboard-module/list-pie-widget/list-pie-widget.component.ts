import { Component, OnInit, Input } from '@angular/core';
import { listPieWidgetcConfig } from './list-pie-widget.config';
import { ApiService } from 'src/app/_services/api.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IChartistData, IPieChartOptions } from 'chartist';
import { ChartType } from 'ng-chartist';
import { ChartistFillDonut } from 'chartist-plugin-fill-donut';

@Component({
  selector: 'app-list-pie-widget',
  templateUrl: './list-pie-widget.component.html',
  styleUrls: ['./list-pie-widget.component.scss']
})
export class ListPieWidgetComponent implements OnInit {
  @Input() public type: string;
  title: string;
  config = {};
  user: string;
  data = [];
  hover: Array<boolean>;
  PieGraph = true;
  chartType: ChartType = 'Pie';
  inventoryWidgetData: IChartistData = { series: [], labels: [] };
  inventoryWidgetOptions: IPieChartOptions = {
    showLabel: false,
    donut: true,
    height: '114px',
    donutWidth: 12,
    donutSolid: true,
    plugins: [

    ],
  };
  count = {};

  private headers = new HttpHeaders({
    'Content-Type': 'application/json; charset=utf-8',
    'Accept': 'application/json, text/plain'
  });

  constructor(
    private service: ApiService,
    private http: HttpClient
  ) { 
    this.config = listPieWidgetcConfig[this.type];
    this.title = this.type.replace("_", " ").replace(/(^|\s)[A-Za-z]/g, c => c.toUpperCase());
    this.user = this.service.getUserProfileDetails()['id'];
  }

  ngOnInit(): void {
  }

  getData(dates: string, status: string, view: string) {
    let url = this.config['dataurl'].replace("{0}", dates).replace("{1}", status).replace("{2}", this.user).replace("{3}", view);

    this.data = this.http.get(url, { headers: this.headers })['results'];

    if (this.config['view'] == 'both') {
      let countUrl = this.config['data_pie_chart']['dataUrl'].replace("{0}", dates).replace("{2}", this.user).replace("{3}", view);
      let today = new Date()

      this.config['data_pie_chart']['pie_chart'].forEach(val => {
        this.count[val['title']] = this.http.get(countUrl.replace("{1}", val['title']), { headers: this.headers })['results'];
      });
      
      this.config['data_pie_chart']['bottom_data'].forEach(val => {
        this.count[val['title']] = this.http.get(countUrl.replace("{1}", val['value']), { headers: this.headers })['results'];
      });
    }
  }

  clickEvent(id: string) {

  }
}
