import { Component, OnInit, Input } from '@angular/core';
import { listPieWidgetConfig } from './list-pie-widget.config';
import { ApiService } from 'src/app/_services/api.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IChartistData, IPieChartOptions } from 'chartist';
import { ChartType } from 'ng-chartist';
import { ChartistFillDonut } from 'chartist-plugin-fill-donut';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';

@Component({
  selector: 'app-list-pie-widget',
  templateUrl: './list-pie-widget.component.html',
  styleUrls: ['./list-pie-widget.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class ListPieWidgetComponent implements OnInit {
  @Input() type = '';
  title: string;
  config = {};
  user: string;
  data = [];
  hover = {};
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
  disabled = false;
  resultArrived = true;
  dropdownOptions1 = [];
  dropdownOptions2 = [
    { label: 'Today', value: 'today' },
    { label: 'MTD', value: 'mtd' },
    { label: 'YTD', value: 'ytd' }
  ];
  dropdownOptions3 = [
    { label: 'My View', value: 'my view' },
    { label: 'Team View', value: 'team view' },
    { label: 'Created by Me', value: 'created by me' }
  ];
  selectedOption1 = {};
  selectedOption2 = this.dropdownOptions2[0];
  selectedOption3 = this.dropdownOptions3[0];
  initialLoad = false;

  private headers = new HttpHeaders({
    'Content-Type': 'application/json; charset=utf-8',
    'Accept': 'application/json, text/plain'
  });

  constructor(
    private service: ApiService,
    private http: HttpClient
  ) { 
  }

  ngOnInit(): void {
    if (this.type != 'tickets') {
      delete this.dropdownOptions3[1];
    }
    this.config = listPieWidgetConfig[this.type];
    if (this.config['view'] == 'both') {
      this.dropdownOptions1 = [
        { label: 'Overdue', value: 'overdue' },
        { label: 'Pending within SLA', value: 'pending within SLA' },
        { label: 'Resolved', value: 'resolved' },
        { label: 'Created', value: 'created' },
        { label: 'Re-opened', value: 'reopened' }
      ];
    } else {
      this.dropdownOptions1 = [
        { label: 'Today', value: 'today' },
        { label: 'Tomorrow', value: 'tomorrow' },
        { label: 'Past', value: 'past' },
        { label: 'Upcoming', value: 'upcoming' }
      ];
    }
    this.selectedOption1 = this.dropdownOptions1[0];
    this.title = this.type.replace("_", " ");
    this.user = this.service.getUserProfileDetails()['id'];
    this.getData();
    this.initialLoad = true;
  }

  getData() {
    this.resultArrived = false;
    this.disabled = true;

    let dates = '';
    let status = '';
    let view = '';

    if (this.config['view'] == 'both') {
      status = this.selectedOption1['value'];
      dates = this.selectedOption2['value'];
      view = this.selectedOption3['value'];
    } else {
      dates = this.selectedOption1['value'];
    }

    let url = this.config['dataurl'].replace("{0}", dates).replace("{1}", status).replace("{2}", this.user).replace("{3}", view);
    let pieData = [];
    this.data = this.http.get(url, { headers: this.headers })['results'];
    let countTotal = 0;

    if (this.config['view'] == 'both') {
      let countUrl = this.config['data_pie_chart']['dataUrl'].replace("{2}", this.user).replace("{3}", view);
      let today = new Date().toString() + ',' + new Date().toString();
      let data1 = this.config['data_pie_chart']['pie_chart'];
      let data2 = this.config['data_pie_chart']['bottom_data'];

      for (let i = 0; i < data1.length; i++) {
        this.count[data1['title']] = this.http.get(countUrl.replace("{0}", dates).replace("{1}", data1['title']), { headers: this.headers })['results'];
      }

      for (let i = 0; i < data1.length; i++) {
        pieData.push({ 'name': data1['title'], 'data': this.count[data1['title']] });
        countTotal += parseInt(this.count[data1['title']]);
      }

      this.inventoryWidgetData.series = pieData;
      this.inventoryWidgetOptions.plugins.push(ChartistFillDonut({
        items: [
          {
            content: '<h5 class="t-18 w-color">' + countTotal + '</h5>'
          }]
      }));

      for (let i = 0; i < data2.length; i++) {
        this.count[data2['title']] = this.http.get(countUrl.replace("{0}", today).replace("{1}", data2['value']), { headers: this.headers })['results'];
      }
    }

    this.resultArrived = true;
    this.disabled = false;
  }

  clickEvent(id: string) {
    if (this.type == 'tickets') {
      window.open(window.location.protocol + "//" + window.location.host + "/tickets/ticketDetail/" + id);
    }
  }

  dynamicFunction(functionName: string, arg1: any, arg2: any) {
    switch (this[functionName].length) {
      case 1:
        return this[functionName](arg1);
      case 2:
        return this[functionName](arg1, arg2);
    }
  }

  arrayToString(value: Array<string>, args: string | Array<string>) {
    let result = "";

    if (Array.isArray(args)) {
      args.forEach(val => {
        result += " | " + value[val];
      });

      result = result.substring(3);
    } else {
      result = value[args];
    }

    return result;
  }

  dropdownEvent1(event) {
    if (event && event.value !== this.selectedOption1['value']) {
      this.selectedOption1 = event;
    }
  }

  dropdownEvent2(event) {
    if (event && event.value !== this.selectedOption2['value']) {
      this.selectedOption2 = event;
    }
  }

  dropdownEvent3(event) {
    if (event && event.value !== this.selectedOption3['value']) {
      this.selectedOption3 = event;
    }
  }
}
