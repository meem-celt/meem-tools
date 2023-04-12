import { Component, OnInit, Input, ElementRef, ViewChild, HostListener, ChangeDetectorRef } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { format, formatDistance, addDays, subDays, isSameDay, startOfDay, endOfDay, startOfMonth, endOfMonth, startOfYear, endOfYear, isPast, differenceInDays, differenceInSeconds } from 'date-fns/esm';
import { EChartsOption } from 'echarts';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UserService } from 'src/app/_services/user.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'dashboard-list-pie-chart',
  templateUrl: './list-pie-chart.component.html',
  styleUrls: ['./list-pie-chart.component.scss']
})
export class ListPieChartComponent implements OnInit {
  @ViewChild('scroller') scroller: ElementRef;
  @Input() config: any;
  title: string;
  type: string;
  user: string;
  data = [];
  PieGraph = true;
  chartOption: EChartsOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: '#11131e',
      borderWidth: 0,
      formatter: (item: any) => {
        let tooltip = '<div class="m-0 d-flex flex-column"><div class="m-0 t-14 w-color"><span class="ml-3">';
        tooltip += item.value + '</span></div><div class="d-flex align-items-center"><div>';
        tooltip += '<span class="oval mr-2" style="background-color: ' + item.color + ';"></span></div>';
        tooltip += '<div class="sub-text l-color text-uppercase">' + item.name + '</div></div></div>';
        return tooltip;
      },
      position: (point: any, params: any, dom: any, rect: any, size: any) => {
        let x = point[0];
        let y = point[1];
        let viewWidth = size.viewSize[0];
        let viewHeight = size.viewSize[1];
        let boxWidth = size.contentSize[0];
        let boxHeight = size.contentSize[1];
        let posX = 0;
        let posY = 0;
        
        if (x >= viewWidth / 2) {
          if (x - boxWidth - 15 > 15) {
            posX = x - boxWidth - 15; 
          } else {
            posX = 15;
          }
        } else {
          if (x + 15 > viewWidth - boxWidth - 15) {
            posX = viewWidth - boxWidth - 15; 
          } else {
            posX = x + 15; 
          }
        }
        if (y >= viewHeight / 2) {
          if (y - boxHeight - 15 > 15) {
            posY = y - boxHeight - 15; 
          } else {
            posY = 15;
          }
        } else {
          if (y + 15 > viewHeight - boxHeight - 15) {
            posY = viewHeight - boxHeight - 15; 
          } else {
            posY = y + 15; 
          }
        }
        return [posX, posY];
      },
      textStyle: {
        fontSize: 10
      }
    },
    series: [
      {
        name: '',
        type: 'pie',
        radius: ['65%', '90%'],
        clockwise: false,
        label: {
          show: false
        },
        labelLine: {
          show: false
        },
        data: [],
        color: [],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  };
  count = {};
  disabled = false;
  resultArrived = true;
  dropdownOptions1 = [];
  dropdownOptions2 = [
    { label: 'Today', value: 'today' },
    { label: 'This Month', value: 'mtd' },
    { label: 'This Year', value: 'ytd' }
  ];
  dropdownOptions3 = [
    { label: 'My View', value: 'my view' },
    { label: 'Team View', value: 'team view' },
    { label: 'Created by Me', value: 'created by me' }
  ];
  dropdownOptions4 = [
    { label: 'Birthday', value: 'Birthday' },
    { label: 'Marriage Anniversary', value: 'Marriage Anniversary' }
  ];
  selectedOption1 = {};
  selectedOption2 = this.dropdownOptions2[1];
  selectedOption3 = this.dropdownOptions3[0];
  selectedOption4 = this.dropdownOptions4[0];
  dropdownCount = 0;
  initialLoad = false;
  reporter: string;
  next: any;
  fetchNext = false;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService, private mixpanelService: MixpanelService, private cdr: ChangeDetectorRef,
    private userService: UserService) { }

  ngOnInit(): void {
    this.type = this.config['type'];
    if (this.type != 'tickets') {
      this.dropdownOptions3.splice(1, 1);
    }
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
    let userDetails = { ...this.userService.userProfileDetails };
    this.reporter = userDetails?.id;
    if (this.reporter) {
      lastValueFrom(this.service.getSalesPersonId(this.reporter)).then((result) => {
        this.user = result['results'][0]['id'];
        this.getData();
      });
    }
  }

  async getData() {
    this.startTime = new Date().getTime();
    this.resultArrived = false;
    this.disabled = true;

    this.dropdownCount = 0;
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

      if (this.type == 'action_items' && status == 'created') {
        date1 = date1.toISOString();
        date2 = date2.toISOString();
      } else {
        date1 = format(date1, 'yyyy-MM-dd');
        date2 = format(date2, 'yyyy-MM-dd');
      }

      switch (this.selectedOption3['value']) {
        case 'my view':
          view = this.type == 'tickets' ? 'assignees=' + this.reporter : 'assignee=' + this.user;
          break;
        case 'team view':
          view = 'my_team=true';
          break;
        case 'created by me':
          view = this.type == 'tickets' ? 'source=' + this.reporter : 'created_by=' + this.user;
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
        date1 = format(date1, "dd'-'MM");
        date2 = format(date2, "dd'-'MM");
      }
    }

    dates = date1 + ',' + date2;
    
    if (this.config['view'] == 'both') {
      if (statusTitle == 'Overdue' && this.selectedOption2['value'] == 'today') {
        this.data = [];
      } else {
        let url = this.config['dataUrl'][status].replace("{0}", dates).replace("{2}", status).replace("{3}", view);

        if (this.type == 'tickets') {
          url = url.replace("{4}", "?fields=id,advertiser__name,expected_due_date,status__name,display_entity_name&depth=1&");
        } else {
          url = url.replace("{4}", "?fields=id,due_date,status__name,assignee__user,action_summary&depth=2&");
        }
        
        await lastValueFrom(this.service.getListPieWidgetData(url)).then((result) => {
          this.dropdownCount = result["recordsTotal"];
          this.data = result["results"];
          this.next = result["next"];
        });

        if (this.type == 'action_items') {
          for (let i = 0; i < this.data.length; i++) {
            this.data[i]['assignee__user__name'] = this.data[i]['assignee'] && this.data[i]['assignee']['user'] ? this.data[i]['assignee']['user']['name'] : '';
            delete this.data[i]['assignee'];
          }
        }
      }
    } else {
      if (this.type == 'special_dates') {
        let url = this.config['dataUrl'][this.selectedOption4['value']].replace("{0}", dates).replace("{1}", this.user);
        await lastValueFrom(this.service.getListPieWidgetData(url)).then((result) => {
          this.dropdownCount = result["recordsTotal"];
          let newData = result["results"];
          this.next = result["next"];

          for (let j = 0; j < newData.length; j++) {
            newData[j]['type'] = this.selectedOption4['value'];
          }

          this.data = newData;
        });
      } else {
        let url = this.config['dataUrl'].replace("{0}", dates).replace("{1}", this.user);
        await lastValueFrom(this.service.getListPieWidgetData(url)).then((result) => {
          this.dropdownCount = result["recordsTotal"];
          this.data = result["results"];
          this.next = result["next"];
        });
      }
    }

    if (this.config['view'] == 'both') {
      let pieData = [];
      let colors = [];
      let countTotal = 0;
      let today = '';
      let data1 = this.config['data_pie_chart']['pie_chart'];
      let data2 = this.config['data_pie_chart']['bottom_data'];
      let color = '';

      for (let i = 0; i < data1.length; i++) {
        this.count[data1[i]['title']] = 0;
        if (data1[i]['title'] == 'Overdue') {
          color = '#FD0F36';
        } else if (data1[i]['title'] == 'Resolved') {
          color = '#19D27E';
        } else {
          color = '#FF9800';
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
          await lastValueFrom(this.service.getListPieWidgetData(countUrl)).then((result) => {
            this.count[data1[i]['title']] = result;
            pieData.push({ 'name': data1[i]['title'], 'value': result });
            colors.push(color)
            countTotal += parseInt(result);
          });
        }
      }
      console.log(pieData, colors);

      this.chartOption.series[0].color = [...colors];
      this.chartOption.series[0].data = [...pieData];
      this.chartOption.series[0].label = {
        color: '#FFF',
        fontSize: '14',
        position: 'center',
        formatter: () => {
          return countTotal;
        }
      };

      for (let i = 0; i < data2.length; i++) {
        if (this.type == 'action_items' && data2[i]['value'] == 'created') {
          today = startOfDay(date).toISOString() + ',' + endOfDay(date).toISOString();
        } else {
          today = format(date, 'yyyy-MM-dd') + ',' + format(date, 'yyyy-MM-dd');
        }
        let countUrl = this.config['dataUrl'][data2[i]['value']].replace("{0}", today).replace("{3}", view).replace("{4}", "count/?");
        await lastValueFrom(this.service.getListPieWidgetData(countUrl)).then((result) => {
          this.count[data2[i]['title']] = result;
        });
      }
      
      for (let i = 0; i < this.data.length; i++) {
        if (this.type == 'tickets') {
          if (this.data[i]['status'] && this.data[i]['status']['name'] == 'Completed') {
            this.data[i]['status__name'] = 'Resolved';
          } else {
            this.data[i]['status__name'] = this.data[i]['expected_due_date'] ? (isPast(endOfDay(new Date(this.data[i]['expected_due_date']))) ? 'Overdue' : 'Pending') : 'Pending';
          }
        } else {
          if (this.data[i]['status'] && this.data[i]['status']['name'] == 'Resolved') {
            this.data[i]['status__name'] = 'Resolved';
          } else {
            this.data[i]['status__name'] = this.data[i]['due_date'] ? (isPast(endOfDay(new Date(this.data[i]['due_date']))) ? 'Overdue' : 'Pending') : 'Pending';
          }
        }
      }
    } else {
      if (this.type == 'meetings') {
        for (let i = 0; i < this.data.length; i++) {
          this.data[i]['model'] = this.data[i]['customerType'] && this.data[i]['customerType']['content_type'] ? this.data[i]['customerType']['content_type']['model'] : '';
          delete this.data[i]['customerType'];
        }
      }
    }

    if (this.type != 'action_items') {
      for (let i = 0; i < this.data.length; i++) {
        this.data[i]['advertiser__name'] = this.data[i]['advertiser'] ? this.data[i]['advertiser']['name'] : '';
        delete this.data[i]['advertiser'];
      }
    }

    this.resultArrived = true;
    this.disabled = false;

    if (!this.initialLoad) {
      this.initialLoad = true;
    }
    this.endTime = new Date().getTime();
    this.mixpanelWidgetEvent();
    this.cdr.detectChanges();
  }

  async fetchNextData() {
    if (this.next) {
      this.fetchNext = true;
      this.disabled = true;
      let newData = [];

      await lastValueFrom(this.service.getListPieWidgetDataNext(this.next)).then((result) => {
        this.dropdownCount = result["recordsTotal"];
        newData = result["results"];
        this.next = result["next"];
  
        if (this.type == 'special_dates') {
          for (let j = 0; j < newData.length; j++) {
            newData[j]['type'] = this.selectedOption4['value'];
          }
        }
      });

      if (this.type == 'action_items') {
        for (let i = 0; i < newData.length; i++) {
          newData[i]['assignee__user__name'] = newData[i]['assignee'] && newData[i]['assignee']['user'] ? newData[i]['assignee']['user']['name'] : '';
          delete newData[i]['assignee'];
        }
      } else if (this.type == 'meetings') {
        for (let i = 0; i < newData.length; i++) {
          newData[i]['model'] = newData[i]['customerType'] && newData[i]['customerType']['content_type'] ? newData[i]['customerType']['content_type']['model'] : '';
          delete newData[i]['customerType'];
        }
      }

      if (this.config['view'] == 'both') {
        for (let i = 0; i < newData.length; i++) {
          if (this.type == 'tickets') {
            if (newData[i]['status'] && newData[i]['status']['name'] == 'Completed') {
              newData[i]['status__name'] = 'Resolved';
            } else {
              newData[i]['status__name'] = newData[i]['expected_due_date'] ? (isPast(endOfDay(new Date(newData[i]['expected_due_date']))) ? 'Overdue' : 'Pending') : 'Pending';
            }
          } else {
            if (newData[i]['status'] && newData[i]['status']['name'] == 'Resolved') {
              newData[i]['status__name'] = 'Resolved';
            } else {
              newData[i]['status__name'] = newData[i]['due_date'] ? (isPast(endOfDay(new Date(newData[i]['due_date']))) ? 'Overdue' : 'Pending') : 'Pending';
            }
          }
        }
      }
      
      if (this.type != 'action_items') {
        for (let i = 0; i < newData.length; i++) {
          newData[i]['advertiser__name'] = newData[i]['advertiser'] ? newData[i]['advertiser']['name'] : '';
          delete newData[i]['advertiser'];
        }
      }
  
      this.data = this.data.concat(newData);
      this.fetchNext = false;
      this.disabled = false;
      this.cdr.detectChanges();
    }
  }

  clickEvent(id: string) {
    let url = '';

    if (this.type == 'tickets') {
      url = "tools/ticketDetail/" + id;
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

      url = "channels?dtTabName=" + tabName + "&createRightPane=" + formName + "&editId=" + id;
    }

    window.open(window.location.protocol + "//" + window.location.host + "/" + environment.base_url + url);
  }

  @HostListener('scroll') scroll() {
    let obj = this.scroller.nativeElement;
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight)) {
      this.fetchNextData();
    }
  }

  dynamicFunction(functionName: string, arg1: Array<string>, arg2: any) {
    if (functionName) {
      return this[functionName](arg1, arg2);
    } else if (arg2) {
      return arg1[arg2];
    } else {
      return '';
    }
  }

  arrayToString(value: Array<string>, args1: string | Array<string>) {
    let result = "";

    if (Array.isArray(args1)) {
      args1.forEach(val => {
        if (value[val] != '' && value[val] != null) {
          result += ' | ' + value[val];
        }
      });

      result = result.substring(3);
      result = result.charAt(0).toUpperCase() + result.substring(1);
    } else {
      result = value[args1];
    }

    return result;
  }

  formatTime(value: Array<string>, args1: string) {
    let date = new Date(value[args1]);
    return format(date, "hh:mm aaaaa'M'");
  }

  contact(value: any, args1: string) {
    let contacts = value[args1];

    if (contacts && contacts[0]) {
      return contacts[0]['first_name'] + (contacts.length > 1 ? ' + ' + (contacts.length - 1) + ' others' : '')
    } else {
      return '';
    }
  }

  contactTooltip(value: any, args1: string) {
    let contacts = value[args1];
    let contactTooltip = '';

    if (contacts && contacts.length > 1) {
      for (let i = 0; i < contacts.length; i++) {
        contactTooltip += ', ' + contacts[i]['first_name'];
      }

      contactTooltip = contactTooltip.substring(2);
    }

    return contactTooltip;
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
      return format(date, "dd MMM '\''") + format(date, "yy");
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
    if (value[args1] == '' || value[args1] == null) {
      return '';
    } else {
      let date = startOfDay(new Date(value[args1]));
      let today = startOfDay(new Date());
      let difference = 0;
      
      if (isSameDay(date, today) || value['status__name'] == 'Resolved') {
        return '';
      } else {
        if (value['status__name'] == 'Pending') {
          difference = differenceInDays(date, today);
        } else {
          difference = differenceInDays(today, date);
        }
      }
  
      return difference + ' day' + (difference > 1 ? 's' : '');
    }
  }

  showDate(value: Array<string>, args1: string): string {
    if (value[args1] == '' || value[args1] == null) {
      return '';
    } else {
      return format(new Date(value[args1]), "dd MMM '\''") + format(new Date(value[args1]), "yy");
    }
  }

  specialDateIcon(value: Array<string>, args1: string): string {
    return 'sbh-24 icon3-' + value[args1].replace(' ', '-').toLowerCase();
  }

  specialDateTooltip(value: Array<string>, args1: string): string {
    return value[args1];
  }

  specialDate(value: Array<string>, args1: string): string {
    return format(new Date(value[value[args1].toLowerCase().replace(" ", "_")]), "dd MMM '\''") + format(new Date(value[value[args1].toLowerCase().replace(" ", "_")]), "yy");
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

  dropdownEvent4(event) {
    if (event && event.label !== this.selectedOption4['label']) {
      this.selectedOption4 = event;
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

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.title, false, this.startTime, this.endTime);
  }
}
