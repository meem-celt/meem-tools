import { Component, OnInit, Input } from '@angular/core';
import { listPieWidgetConfig } from './list-pie-widget.config';
import { ApiService } from 'src/app/_services/api.service';
import { IChartistData, IPieChartOptions } from 'chartist';
import { ChartType } from 'ng-chartist';
import { ChartistFillDonut } from 'chartist-plugin-fill-donut';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';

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

  constructor(
    private service: ApiService,
    private formatDatePipe: FormatDatePipe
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
    this.service.getUserProfileDetails().toPromise().then((result) => {
      this.user = result['id'];
    });

    this.user = this.service.getUserProfileDetails()['id'];
    this.getData();
    this.initialLoad = true;
  }

  getData() {
    this.resultArrived = false;
    this.disabled = true;

    let date1 = '';
    let date2 = '';
    let dates = '';
    let status = '';
    let view = '';
    let day = 24 * 60 * 60 * 1000;
    this.data = [];

    if (this.config['view'] == 'both') {
      status = this.selectedOption1['value'];
      view = this.selectedOption3['value'];
      let date = new Date();
      
      switch (this.selectedOption2['value']) {
        case 'today':
          date1 = this.dateFormat(0);
          date2 = this.dateFormat(day - 1);
          break;
        case 'mtd':
          date1 = new Date(date.getFullYear(), date.getMonth(), 1).toISOString();
          date2 = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59).toISOString();
          break;
        case 'ytd':
          date1 = new Date(date.getFullYear(), 0, 1).toISOString();
          date2 = new Date(date.getFullYear(), 11, 1, 23, 59, 59).toISOString();
          break;
      }
    } else {
      switch (this.selectedOption1['value']) {
        case 'today':
          date1 = this.dateFormat(0);
          date2 = this.dateFormat(day - 1);
          break;
        case 'tomorrow':
          date1 = this.dateFormat(day);
          date2 = this.dateFormat(2 * day - 1);
          break;
        case 'upcoming':
          date1 = this.dateFormat(2 * day);
          date2 = this.dateFormat(7 * day - 1);
          break;
        case 'past':
          date1 = this.dateFormat(-7 * day);
          date2 = this.dateFormat(-1);
          break;
      }
    }

    dates = date1 + ',' + date2;

    if (Array.isArray(this.config['dataUrl'])) {
      for (let i = 0; i < this.config['dataUrl'].length; i++) {
        let url = this.config['dataUrl'][i]['url'].replace("{0}", dates).replace("{1}", status).replace("{2}", this.user).replace("{3}", view);
        let data = [];
        this.service.getListPieWidgetData(url).toPromise().then((result) => {
          data = result;
        });

        for (let j = 0; j < data.length; j++) {
          data[j]['type'] = this.config['dataUrl'][i]['name'];
        }

        this.data.concat(data);
      }
    } else {
      let url = this.config['dataUrl'].replace("{0}", dates).replace("{1}", status).replace("{2}", this.user).replace("{3}", view);
      this.service.getListPieWidgetData(url).toPromise().then((result) => {
        this.data = result;
      });
    }


    if (this.config['view'] == 'both') {
      let pieData = [];
      let countTotal = 0;
      this.count = {};
      let countUrl = this.config['data_pie_chart']['dataUrl'].replace("{2}", this.user).replace("{3}", view);
      let today = new Date().toISOString() + ',' + new Date().toISOString();
      let data1 = this.config['data_pie_chart']['pie_chart'];
      let data2 = this.config['data_pie_chart']['bottom_data'];

      for (let i = 0; i < data1.length; i++) {
        this.service.getListPieWidgetData(countUrl.replace("{0}", dates).replace("{1}", data1['value'])).toPromise().then((result) => {
          this.count[data1['title']] = result;
        });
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
        this.service.getListPieWidgetData(countUrl.replace("{0}", today).replace("{1}", data2['value'])).toPromise().then((result) => {
          this.count[data1['title']] = result;
        });
      }
      
      for (let i = 0; i < this.data.length; i++) {
        this.data[i]['lead__name'] = this.data[i]['lead']['name'];
        delete this.data[i]['lead'];
      }
    } else {
      for (let i = 0; i < this.data.length; i++) {
        this.data[i]['salesPerson__name'] = this.data[i]['salesPerson']['name'];
        delete this.data[i]['salesPerson'];
      }
    }

    for (let i = 0; i < this.data.length; i++) {
      this.data[i]['advertiser__name'] = this.data[i]['advertiser']['name'];
      delete this.data[i]['advertiser'];
    }

    this.resultArrived = true;
    this.disabled = false;
  }

  clickEvent(id: string) {
    if (this.type == 'tickets') {
      window.open(window.location.protocol + "//" + window.location.host + "/tickets/ticketDetail/" + id);
    } else {
      let formName = '';

      switch(this.type) {
        case 'meetings':
          formName = 'editMeeting';
          break;
        case 'special_dates':
          formName = 'editContact';
          break;
        case 'action_items':
          formName = 'editMeetingActionItems';
          break;
      }

      this.service.setCreateEditForm(id, '/channels', formName);
    }
  }

  dynamicFunction(functionName: string, arg1: Array<string>, arg2: any) {
    if (functionName) {
      switch(this[functionName].length) {
        case 1:
          return this[functionName](arg1);
        case 2:
          return this[functionName](arg1, arg2);
      }
    } else if (arg2) {
      return arg1[arg2];
    } else {
      return '';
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

  formatTime(value: Array<string>, args1: string) {
    let date = new Date(value[args1]);
    
    let hours = date.getHours();
    let mins = date.getMinutes().toString();
    let ampm = hours >= 12 ? 'PM' : 'AM';

    hours %= 12;
    hours = hours || 12;
    mins = parseInt(mins) < 10 ? '0' + mins : mins;

    return hours + ':' + mins + ' ' + ampm;
  }

  todayCheckBottom(value: Array<string>, args1: string) {
    let date = new Date(value[args1]);
    let today = new Date();
    let tomorrow = new Date(new Date().getTime() + 24 * 60 * 60 * 1000);

    if (this.datesCheck(date, today)) {
      if (date.getTime() <= today.getTime()) {
        return 'complete';
      } else {
        let timeDifferenceHours = Math.round((((today.getTime() - date.getTime()) / 1000) / 60) / 60);
        let timeDifferenceMins = Math.round(((today.getTime() - date.getTime()) / 1000) / 60);

        if (timeDifferenceHours > 0) {
          return 'in ' + timeDifferenceHours + (timeDifferenceHours > 1 ? ' hours' : ' hour');
        } else {
          return 'in ' + timeDifferenceMins + (timeDifferenceMins > 1 ? ' mins' : ' min');
        }
      }
    } else if (this.datesCheck(date, tomorrow)) {
      return '';
    } else {
      return this.formatDatePipe.transform(date.toString());
    }
  }

  datesCheck(date1: Date, date2: Date): boolean {
    return date1.getDate() == date2.getDate() && date1.getMonth() == date2.getMonth() && date1.getFullYear() == date2.getFullYear();
  }

  statusColor(value: Array<string>) {
    switch(value['type']) {
      case 'overdue':
        return 'failed';
      case 'pending within SLA':
        return 'orange-peel';
      case 'resolved':
        return 'live-green';
    }
  }

  statusIcon(value: Array<string>) {
    switch(value['type']) {
      case 'overdue':
        return 'icon2-warning';
      case 'pending within SLA':
        return 'icon-notification';
      case 'resolved':
        return 'icon-checkmark';
    }
  }

  countDown(value: Array<string>, args1: string) {
    let date = new Date(value[args1]);
    
    switch(value['type']) {
      case 'overdue':
        return this.dateDiff(date.getTime() - new Date().getTime());
      case 'pending within SLA':
        return this.dateDiff(new Date().getTime() - date.getTime());
      case 'resolved':
        return '';
    }
  }

  showDate(value: Array<string>, args1: string): string {
    let date = new Date(value[args1]);
    return this.formatDatePipe.transform(date.toString());
  }

  specialDateIcon(value: Array<string>, args1: string): string {
    let name = value[args1].replace(' ', '-');
    return name + '/' + name;
  }

  meetingHighlighter(value: Array<string>, args1: string): string {
    let date = new Date(value[args1]).getTime();
    let today = new Date().getTime();

    if (date > today && Math.round((date - today) / 1000 / 60) <= 30) {
      return 'row-Highlight';
    } else {
      return '';
    }
  }

  dateDiff(sec: number): string {
    let days = Math.round(sec / 1000 / 60 / 60 / 24);
    return days == 0 ? '1' : days.toString();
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

  dateFormat(sec: number): string {
    return new Date(new Date(new Date().toDateString()).getTime() + sec).toISOString()
  }
}
