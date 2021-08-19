import { Component, OnInit, Input } from '@angular/core';
import { listPieWidgetConfig } from './list-pie-widget.config';
import { ApiService } from 'src/app/_services/api.service';
import { IChartistData, IPieChartOptions } from 'chartist';
import { ChartType } from 'ng-chartist';
import ChartistFillDonut from 'chartist-plugin-fill-donut';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { format, formatDistance, addDays, subDays, isSameDay, startOfDay, endOfDay, startOfMonth, endOfMonth, startOfYear, endOfYear, compareAsc, isPast, differenceInDays, differenceInSeconds } from 'date-fns';
import { environment } from 'src/environments/environment';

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
      this.dropdownOptions3.splice(1, 1);
    }
    this.config = listPieWidgetConfig[this.type];
    if (this.config['view'] == 'both') {
      this.dropdownOptions1 = [
        { label: 'Overdue', value: 'pending' },
        { label: 'Pending within SLA', value: 'pending' },
        { label: 'Resolved', value: 'resolved' },
        { label: 'Created', value: 'created' }
      ];
    } else {
      this.PieGraph = false;
      this.dropdownOptions1 = [
        { label: 'Today', value: 'today' },
        { label: 'Tomorrow', value: 'tomorrow' },
        { label: 'Past', value: 'past' },
        { label: 'Upcoming', value: 'upcoming' }
      ];
    }
    this.selectedOption1 = this.dropdownOptions1[0];
    this.title = this.type.replace("_", " ");
    this.service.getUserProfileDetails().toPromise().then((res) => {
      this.service.getSalesPersonId(res['id']).toPromise().then((result) => {
        this.user = result['results'][0]['id'];
        this.getData();
      });
    });
  }

  async getData() {
    this.resultArrived = false;
    this.disabled = true;

    let date1: any;
    let date2: any;
    let dates = '';
    let status = '';
    let statusTitle = '';
    let view = '';
    this.data = [];
    let date = new Date(new Date().toDateString());

    if (this.config['view'] == 'both') {
      status = this.selectedOption1['value'];
      statusTitle = this.selectedOption1['label'];
      
      switch (this.selectedOption2['value']) {
        case 'today':
          date1 = date;
          date2 = endOfDay(date1);
          break;
        case 'mtd':
          date1 = statusTitle == 'Pending within SLA' ? date : startOfMonth(date);
          date2 = statusTitle == 'Overdue' ? subDays(date, 1) : endOfMonth(date);
          break;
        case 'ytd':
          date1 = statusTitle == 'Pending within SLA' ? date : startOfYear(date);
          date2 = statusTitle == 'Overdue' ? subDays(date, 1) : endOfYear(date);
          break;
      }

      if (status == 'created') {
        date1 = date1.toISOString();
        date2 = date2.toISOString();
      } else {
        date1 = format(date1, 'yyyy-MM-dd');
        date2 = format(date2, 'yyyy-MM-dd');
      }

      switch (this.selectedOption3['value']) {
        case 'my view':
          view = 'assignee' + (this.type == 'tickets' ? 's' : '') + '=' + this.user;
          break;
        case 'team view':
          view = 'my_team=true';
          break;
        case 'created by me':
          view = (this.type == 'tickets' ? 'sales_person__user__id' : 'created_by') + '=' + this.user;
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
      if (statusTitle == 'Overdue' && this.selectedOption2['value'] == 'today') {
        this.data = [];
      } else {
        let url = this.config['dataUrl'][status].replace("{0}", dates).replace("{2}", status).replace("{3}", view);

        if (this.type == 'tickets') {
          url = url.replace("{4}", "?fields=id,advertiser__name,expected_due_date,status__name,content_type__model,object_id&depth=1&");
        } else {
          url = url.replace("{4}", "?fields=id,due_date,status__name,dsrmeeting__advertiser,dsrmeeting__lead&depth=2&");
        }
        
        await this.service.getListPieWidgetData(url).toPromise().then((result) => {
          this.data = result["results"];
        });

        if (this.type == 'tickets') {
          for (let i = 0; i < this.data.length; i++) {
            await this.service.getListPieWidgetData('core/' + this.data[i]['content_type']['model'] + '/' + this.data[i]['object_id'] + '/?fields=name').toPromise().then((result) => {
              this.data[i]['name'] = result['name'];
            }).catch(() => {
              this.data[i]['name'] = '';
            });
            delete this.data[i]['content_type'];
            delete this.data[i]['object_id'];
          }
        } else {
          for (let i = 0; i < this.data.length; i++) {
            this.data[i]['advertiser'] = this.data[i]['dsrmeeting'] ? this.data[i]['dsrmeeting']['advertiser'] : '';
            this.data[i]['lead__name'] = this.data[i]['dsrmeeting'] && this.data[i]['dsrmeeting']['lead'] ? this.data[i]['dsrmeeting']['lead']['name'] : '';
            delete this.data[i]['dsrmeeting'];
          }
        }
      }
    } else {
      let data = [];

      for (let i = 0; i < this.config['dataUrl'].length; i++) {
        let url = this.config['dataUrl'][i]['url'].replace("{0}", dates).replace("{1}", this.user);
        await this.service.getListPieWidgetData(url).toPromise().then((result) => {
          let newData = result["results"];

          for (let j = 0; j < newData.length; j++) {
            newData[j]['type'] = this.config['dataUrl'][i]['name'];
          }

          data = data.concat(newData);
        });
      }

      this.data = data;
    }

    if (this.config['view'] == 'both') {
      let pieData = [];
      let countTotal = 0;
      let today = '';
      let data1 = this.config['data_pie_chart']['pie_chart'];
      let data2 = this.config['data_pie_chart']['bottom_data'];
      let color = '';

      for (let i = 0; i < data1.length; i++) {
        this.count[data1[i]['title']] = 0;
        if (data1[i]['title'] == 'Overdue') {
          color = 'failed';
        } else if (data1[i]['title'] == 'Resolved') {
          color = 'live-green';
        } else {
          color = 'orange-peel';
        }

        if (!(data1[i]['title'] == 'Overdue' && this.selectedOption2['value'] == 'today')) {
          let date3: any;
          let date4: any;
          let dates2 = '';
          let tod = new Date(new Date().toDateString())
      
          switch (this.selectedOption2['value']) {
            case 'today':
              date3 = tod;
              date4 = endOfDay(date3);
              break;
            case 'mtd':
              date3 = data1[i]['title'] == 'Pending Within SLA' ? tod : startOfMonth(tod);
              date4 = data1[i]['title'] == 'Overdue' ? subDays(tod, 1) : endOfMonth(tod);
              break;
            case 'ytd':
              date3 = data1[i]['title'] == 'Pending Within SLA' ? tod : startOfYear(tod);
              date4 = data1[i]['title'] == 'Overdue' ? subDays(tod, 1) : endOfYear(tod);
              break;
          }
    
          dates2 = format(date3, 'yyyy-MM-dd') + ',' + format(date4, 'yyyy-MM-dd');
          
          let countUrl = this.config['dataUrl'][data1[i]['value']].replace("{0}", dates2).replace("{3}", view).replace("{4}", "count/?");
          await this.service.getListPieWidgetData(countUrl).toPromise().then((result) => {
            this.count[data1[i]['title']] = result;
            if (result && parseInt(result) > 0) {
              pieData.push({ 'name': data1[i]['title'], 'data': result, 'className': color });
              countTotal += parseInt(result);
            }
          });
        }
      }

      this.inventoryWidgetData.series = pieData;
      this.inventoryWidgetOptions.plugins.push(ChartistFillDonut({
        items: [
          {
            content: '<h5 class="t-18 w-color">' + countTotal + '</h5>'
          }
        ]
      }));

      if (!this.initialLoad) {
        for (let i = 0; i < data2.length; i++) {
          today = data2[i]['value'] == 'created' ? startOfDay(date).toISOString() + ',' + endOfDay(date).toISOString() : format(date, 'yyyy-MM-dd') + ',' + format(date, 'yyyy-MM-dd');
          let countUrl = this.config['dataUrl'][data2[i]['value']].replace("{0}", today).replace("{3}", view).replace("{4}", "count/?");
          await this.service.getListPieWidgetData(countUrl).toPromise().then((result) => {
            this.count[data2[i]['title']] = result;
          });
        }
      }
      
      for (let i = 0; i < this.data.length; i++) {
        if (this.data[i]['status']) {
          if (this.type == 'tickets') {
            this.data[i]['status__name'] = this.data[i]['status']['name'] == 'Completed' ? 'Resolved' : (isPast(endOfDay(new Date(this.data[i]['expected_due_date']))) ? 'Overdue' : 'Pending');
          } else {
            this.data[i]['status__name'] = this.data[i]['status']['name'] == 'Resolved' ? 'Resolved' : (isPast(endOfDay(new Date(this.data[i]['due_date']))) ? 'Overdue' : 'Pending');
          }
          delete this.data[i]['status'];
        } else {
          if (this.type == 'tickets') {
            this.data[i]['status__name'] = isPast(new Date(this.data[i]['expected_due_date'])) ? 'Overdue' : 'Pending';
          } else {
            this.data[i]['status__name'] = isPast(new Date(this.data[i]['due_date'])) ? 'Overdue' : 'Pending';
          }
        }
      }
    } else {
      if (this.type == 'meetings') {
        for (let i = 0; i < this.data.length; i++) {
          if (this.data[i]['salesPerson']) {
            this.data[i]['salesPerson__name'] = this.data[i]['salesPerson']['name'];
            delete this.data[i]['salesPerson'];
          } else {
            this.data[i]['salesPerson__name'] = "";
          }
          if (this.data[i]['meetingType']) {
            this.data[i]['meetingType__name'] = this.data[i]['meetingType']['name'];
            delete this.data[i]['meetingType'];
          } else {
            this.data[i]['meetingType__name'] = "";
          }
        }
      }
    }

    for (let i = 0; i < this.data.length; i++) {
      if (this.data[i]['advertiser']) {
        this.data[i]['advertiser__name'] = this.data[i]['advertiser']['name'];
        delete this.data[i]['advertiser'];
      } else {
        this.data[i]['advertiser__name'] = "";
      }
    }

    if (this.type == 'special_dates') {
      this.data.sort((a, b) => compareAsc(new Date(a[a['type'].toLowerCase().replace(" ", "_")]), new Date(b[b['type'].toLowerCase().replace(" ", "_")])));
    } else if (this.type == 'meetings') {
      this.data.sort((a, b) => compareAsc(new Date(a['meetingDateTime']), new Date(b['meetingDateTime'])));
    } else if (this.type == 'tickets') {
      this.data.sort((a, b) => compareAsc(new Date(a['expected_due_date']), new Date(b['expected_due_date'])));
    } else {
      this.data.sort((a, b) => compareAsc(new Date(a['due_date']), new Date(b['due_date'])));
    }

    this.resultArrived = true;
    this.disabled = false;

    if (!this.initialLoad) {
      this.initialLoad = true;
    }
  }

  clickEvent(id: string) {
    let url = '';

    if (this.type == 'tickets') {
      url = "tickets/ticketDetail/" + id;
    } else {
      let tabName = '';
      let formName = '';

      switch(this.type) {
        case 'meetings':
          tabName = 'Meetings';
          formName = 'editMeeting';
          break;
        case 'special_dates':
          tabName = 'Contacts';
          formName = 'editContact';
          break;
        case 'action_items':
          tabName = 'Action Items';
          formName = 'editMeetingActionItems';
          break;
      }

      url = "channels?dtTabName=" + tabName + "&editRightPane=" + formName + "&editId=" + id;
    }

    window.open(window.location.protocol + "//" + window.location.host + "/" + environment.base_url + url);
  }

  dynamicFunction(functionName: string, arg1: Array<string>, arg2: any, arg3: any) {
    if (functionName) {
      if (this[functionName].length == 2) {
        return this[functionName](arg1, arg2);
      } else {
        return this[functionName](arg1, arg2, arg3);
      }
    } else if (arg2) {
      return arg1[arg2];
    } else {
      return '';
    }
  }

  arrayToString(value: Array<string>, args1: string | Array<string>, args2: string) {
    let result = "";

    if (Array.isArray(args1)) {
      args1.forEach(val => {
        if (value[val] != '' && value[val] != 'null') {
          result += args2 + value[val];
        }
      });

      result = result.substring(args2.length);
    } else {
      result = value[args1];
    }

    return result;
  }

  formatTime(value: Array<string>, args1: string) {
    let date = new Date(value[args1]);
    return format(date, "hh:mm aaaaa'M'");
  }

  todayCheckBottom(value: Array<string>, args1: string) {
    let date = new Date(value[args1]);
    let today = new Date();
    let tomorrow = addDays(today, 1);

    if (isSameDay(date, today)) {
      if (date.getTime() <= today.getTime()) {
        return 'complete';
      } else {
        return formatDistance(date, today, { addSuffix: true }).replace(" about", "");
      }
    } else if (isSameDay(date, tomorrow)) {
      return '';
    } else {
      return this.formatDatePipe.transform(date.toString());
    }
  }

  meetingHighlighter(value: Array<string>, args1: string): string {
    let date = new Date(value[args1]);
    let today = new Date();
    let difference = differenceInSeconds(date, today);

    return difference < 30 * 60 && difference > 0  ? 'row-Highlight' : '';
  }

  statusColor(value: Array<string>, args1: string) {
    switch(value[args1]) {
      case 'Overdue':
        return 'failed-color';
      case 'Pending':
        return 'orange-peel-color';
      case 'Resolved':
        return 'live-green-color';
    }
  }

  statusIcon(value: Array<string>, args1: string) {
    let css: string;

    switch(value[args1]) {
      case 'Overdue':
        css = 'icon2-warning';
        break;
      case 'Pending':
        css = 'icon2-pending';
        break;
      case 'Resolved':
        css = 'icon2-check';
        break;
    }

    return css + ' t-14 valign-middle';
  }

  countdown(value: Array<string>, args1: string) {
    let date = new Date(value[args1]);
    let today = new Date();
    
    if (isSameDay(date, today) || value['status__name'] == 'Resolved') {
      return '';
    } else {
      if (value['status__name'] == 'Pending') {
        return differenceInDays(date, today) + ' days';
      } else {
        return differenceInDays(today, date) + ' days';
      }
    }
  }

  showDate(value: Array<string>, args1: string): string {
    return this.formatDatePipe.transform(new Date(value[args1]).toString());
  }

  specialDateIcon(value: Array<string>, args1: string): string {
    return 'sbh-24 icon3-' + value[args1].replace(' ', '-').toLowerCase();
  }

  specialDateTooltip(value: Array<string>, args1: string): string {
    return value[args1];
  }

  specialDate(value: Array<string>, args1: string): string {
    return this.formatDatePipe.transform(new Date(value[value[args1].toLowerCase().replace(" ", "_")]).toString());
  }

  dropdownEvent1(event) {
    if (event && event.label !== this.selectedOption1['label']) {
      this.selectedOption1 = event;
      this.getData();
    }
  }

  dropdownEvent2(event) {
    if (event && event.label !== this.selectedOption2['label']) {
      this.selectedOption2 = event;
      this.getData();
    }
  }

  dropdownEvent3(event) {
    if (event && event.label !== this.selectedOption3['label']) {
      this.selectedOption3 = event;
      this.getData();
    }
  }

  list(item: string) {
    switch(item) {
      case 'Overdue':
        this.selectedOption1 = this.dropdownOptions1[0];
        break;
      case 'Pending Within SLA':
        this.selectedOption1 = this.dropdownOptions1[1];
        break;
      case 'Resolved':
        this.selectedOption1 = this.dropdownOptions1[2];
        break;
      case 'Created Today':
        this.selectedOption1 = this.dropdownOptions1[3];
        this.selectedOption2 = this.dropdownOptions2[0];
        break;
      case 'Resolved Today':
        this.selectedOption1 = this.dropdownOptions1[2];
        this.selectedOption2 = this.dropdownOptions2[0];
        break;
      case 'SLA Ending Today':
        this.selectedOption1 = this.dropdownOptions1[1];
        this.selectedOption2 = this.dropdownOptions2[0];
        break;
    }

    this.PieGraph = false;
    this.getData();
  }
}
