import { Component, OnInit, Input } from '@angular/core';
import { listPieWidgetConfig } from './list-pie-widget.config';
import { ApiService } from 'src/app/_services/api.service';
import { IChartistData, IPieChartOptions } from 'chartist';
import { ChartType } from 'ng-chartist';
import { ChartistFillDonut } from 'chartist-plugin-fill-donut';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { format, formatDistance, addDays, subDays, isSameDay, startOfDay, endOfDay, startOfMonth, endOfMonth, startOfYear, endOfYear, compareAsc } from 'date-fns';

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
    this.getData();
    this.initialLoad = true;
  }

  getData() {
    this.resultArrived = false;
    this.disabled = true;

    let date1: any;
    let date2: any;
    let dates = '';
    let status = '';
    let view = '';
    this.data = [];
    let date = new Date(new Date().toDateString());

    if (this.config['view'] == 'both') {
      status = this.selectedOption1['value'];
      
      switch (this.selectedOption2['value']) {
        case 'today':
          date1 = date;
          date2 = endOfDay(date1);
          break;
        case 'mtd':
          date1 = startOfMonth(date);
          date2 = endOfMonth(date);
          break;
        case 'ytd':
          date1 = startOfYear(date);
          date2 = endOfYear(date);
          break;
      }

      date1 = date1.toISOString();
      date2 = date2.toISOString();

      switch (this.selectedOption3['value']) {
        case 'my view':
          view = 'assignees__in=' + this.user;
          break;
        case 'team view':
          view = 'salesPersons__id__in=' + this.user;
          break;
        case 'created by me':
          view = 'salesPerson__id=' + this.user;
          break;
      }
    } else {
      switch (this.selectedOption1['value']) {
        case 'today':
          date1 = date;
          date2 = endOfDay(date1);
          break;
        case 'tomorrow':
          date1 = addDays(date, 1);
          date2 = endOfDay(date1);
          break;
        case 'upcoming':
          date1 = addDays(date, 2);
          date2 = endOfDay(addDays(date, 6));
          break;
        case 'past':
          date1 = subDays(date, 7);
          date2 = endOfDay(subDays(date, 1));
          break;
      }

      if (this.type == 'meetings') {
        date1 = date1.toISOString();
        date2 = date2.toISOString();
      } else {
        date1 = format(date1, 'yyyy-MM-dd');
        date2 = format(date2, 'yyyy-MM-dd');
      }
    }

    dates = date1 + ',' + date2;

    if (this.config['view'] == 'both') {
      let url = this.config['dataUrl'][status].replace("{0}", dates).replace("{1}", status).replace("{3}", view).replace("{4}", "");
      this.service.getListPieWidgetData(url).toPromise().then((result) => {
        this.data = result;
      });
    } else {
      if (Array.isArray(this.config['dataUrl'])) {
        for (let i = 0; i < this.config['dataUrl'].length; i++) {
          let url = this.config['dataUrl'][i]['url'].replace("{0}", dates);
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
        let url = this.config['dataUrl'].replace("{0}", dates).replace("{1}", this.user);
        this.service.getListPieWidgetData(url).toPromise().then((result) => {
          this.data = result;
        });
      }
    }

    if (this.config['view'] == 'both') {
      let pieData = [];
      let countTotal = 0;
      this.count = {};
      let today = '';
      let data1 = this.config['data_pie_chart']['pie_chart'];
      let data2 = this.config['data_pie_chart']['bottom_data'];

      for (let i = 0; i < data1.length; i++) {
        let countUrl = this.config['dataUrl'][data1[i]['value']].replace("{0}", dates).replace("{2}", data1[i]['value']).replace("{3}", view).replace("{4}", "count/");
        this.service.getListPieWidgetData(countUrl).toPromise().then((result) => {
          this.count[data1[i]['title']] = result;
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
        today = data2[i]['value'] == 'SLA ending' ? format(date, 'yyyy-MM-dd') : startOfDay(date).toISOString() + ',' + endOfDay(date).toISOString();
        let countUrl = this.config['dataUrl'][data2[i]['value']].replace("{0}", today).replace("{2}", data2[i]['value']).replace("{3}", view).replace("{4}", "count/");
        this.service.getListPieWidgetData(countUrl).toPromise().then((result) => {
          this.count[data2[i]['title']] = result;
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

    if (this.type == 'specialDates') {
      this.data.sort((a, b) => (a['salesPerson__name'] > b['salesPerson__name']) ? 1 : ((a['salesPerson__name'] > b['salesPerson__name']) ? -1 : 0));
    } else if (this.type == 'meetings') {
      this.data.sort((a, b) => compareAsc(new Date(a['meetingDateTime']), new Date(b['meetingDateTime'])));
    } else {
      this.data.sort((a, b) => compareAsc(new Date(a['expected_due_date']), new Date(b['expected_due_date'])));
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
    return format(date, "hh:mm aaaaa'm'");
  }

  todayCheckBottom(value: Array<string>, args1: string) {
    let date = new Date(value[args1]);
    let today = new Date();
    let tomorrow = addDays(today, 1);

    if (isSameDay(date, today)) {
      if (date.getTime() <= today.getTime()) {
        return 'complete';
      } else {
        return formatDistance(date, today, { addSuffix: true });
      }
    } else if (isSameDay(date, tomorrow)) {
      return '';
    } else {
      return this.formatDatePipe.transform(date.toString());
    }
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
        return 'icon2-pending';
      case 'resolved':
        return 'icon2-check';
    }
  }

  countDown(value: Array<string>, args1: string) {
    let date = new Date(value[args1]);
    
    switch(value['type']) {
      case 'overdue':
        return formatDistance(date, new Date(), { addSuffix: true });
      case 'pending within SLA':
        return formatDistance(new Date(), date, { addSuffix: true });
      case 'resolved':
        return '';
    }
  }

  showDate(value: Array<string>, args1: string): string {
    let date = new Date(value[args1]);
    return this.formatDatePipe.transform(date.toString());
  }

  specialDateIcon(value: Array<string>, args1: string): string {
    return 'op5 icon3-' + value[args1].replace(' ', '-').toLowerCase();
  }

  specialDateTooltip(value: Array<string>, args1: string): string {
    return value[args1];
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
}
