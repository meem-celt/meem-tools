import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { CalendarOptions, DateSelectArg, EventApi, EventClickArg } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { CalenderUtility } from '../helper/calender.utils';


@Component({
  selector: 'app-calender',
  templateUrl: './calender.component.html',
  styleUrls: ['./calender.component.scss']
})
export class CalenderComponent{
  @Input() initialView = 'dayGridMonth';
  currentEvents: EventApi[] = [];
  self: any;

  calendarOptions: CalendarOptions = {
    plugins: [
      dayGridPlugin,
      interactionPlugin
    ],
    initialView: this.initialView,
    weekends: true,
    headerToolbar: {
      left: 'prev',
      center: 'title',
      right: 'next'
    },
    editable: false,
    selectable: true,
    dayMaxEvents: true,
    select: this.handleDateSelect.bind(this),
    eventClick: this.handleEventClick.bind(this),
    eventsSet: this.handleEvents.bind(this),
    eventMouseEnter: this.mouseEnter.bind(this),
    eventMouseLeave: this.mouseLeave.bind(this),
    datesSet: this.handleMonthChange.bind(this),
    // dayCellDidMount: this.eventContent.bind(this),
    eventContent: function (arg) { 
      { html: '<button mat-button>mybutton</button>' }
    },
  };

  constructor(private changeDetector: ChangeDetectorRef,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private router: Router
    ) {
      this.self = this;
      document.documentElement.style.setProperty('--fc-bg-event-color', `unset`);
      document.documentElement.style.setProperty('--fc-bg-event-opacity', `unset`);
      this.dataShare.setStickyHeaderTitle({ 'page': 'calender', 'title': "calender" });
      this.breadcrumbService.addBreadcrumb({type: 'calender', label: "calender", url: this.router.url });
  }

  eventContent(args) {
    let element = "<i class='icon ic-12 icon2-search'></i>";
    args.el.prepend(element);
  }

  async handleMonthChange(payload) {
    console.log('handleMonth change has been been');
    console.log(payload.startStr, payload.endStr)
  }

  handleDateSelect(selectInfo: DateSelectArg) {
    console.log(selectInfo)
    const title = 1; //prompt('Please enter a new title for your event');
    const calendarApi = selectInfo.view.calendar;

    calendarApi.unselect(); // clear date selection


    if (title) {
      this.currentEvents.push(CalenderUtility.addDayBackGroundEvent(title, selectInfo.startStr, selectInfo.endStr, { textColor: 'red' }));
      this.currentEvents.push(CalenderUtility.addEvent(title, selectInfo.startStr, selectInfo.endStr, { textColor: 'red' }));
    }
    this.calendarOptions.events = this.currentEvents;
    this.changeDetector.detectChanges(); 
  }

  handleEventClick(clickInfo: EventClickArg) {
    console.log(clickInfo)
    // if (confirm(`Are you sure you want to delete the event '${clickInfo.event.title}'`)) {
    //   clickInfo.event.remove();
    // }
  }

  handleEvents(events: EventApi[]) {
    console.log(events)
    this.currentEvents = events;
    this.changeDetector.detectChanges();
  }


  mouseEnter(event) {
    console.log(event);
  }

  mouseLeave(event) {
    console.log(event)
  }

  explore(event, arg) {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'activeURL': this.router.url, 'paneType': 'FormPane', 'data':{'key': 'createLead'} });
    console.log(event, arg.event._context)
  }
}
