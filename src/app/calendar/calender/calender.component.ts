import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { CalendarOptions, DateSelectArg, EventApi, EventClickArg } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { addDays } from 'date-fns/esm';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';


@Component({
  selector: 'app-calender',
  templateUrl: './calender.component.html',
  styleUrls: ['./calender.component.scss']
})
export class CalenderComponent{
  currentEvents: EventApi[] = [];

  calendarOptions: CalendarOptions = {
    plugins: [
      dayGridPlugin,
      interactionPlugin
    ],
    initialView: 'dayGridMonth',
    weekends: true,
    headerToolbar: {
      left: 'prev',
      center: 'title',
      right: 'next'
    },
    events: [
      {
        start: addDays(new Date(), 2),
        end: addDays(new Date(), 3),
        display: 'background',
        color: 'red'
      }
    ],
    editable: true,
    selectable: true,
    select: this.handleDateSelect.bind(this),
    eventClick: this.handleEventClick.bind(this),
    eventsSet: this.handleEvents.bind(this)
  };

  constructor(private changeDetector: ChangeDetectorRef,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private router: Router
    ) {
      document.documentElement.style.setProperty('--fc-bg-event-color', `unset`);
      document.documentElement.style.setProperty('--fc-bg-event-opacity', `unset`);
      this.dataShare.setStickyHeaderTitle({ 'page': 'calender', 'title': "calender" });
      this.breadcrumbService.addBreadcrumb({type: 'calender', label: "calender", url: this.router.url });
  }

  handleDateSelect(selectInfo: DateSelectArg) {
    console.log(selectInfo)
    const title = prompt('Please enter a new title for your event');
    const calendarApi = selectInfo.view.calendar;

    calendarApi.unselect(); // clear date selection

    if (title) {
      calendarApi.addEvent({
        id: Math.random().toString(),
        title,
        start: selectInfo.startStr,
        end: selectInfo.endStr,
        allDay: selectInfo.allDay,
        display: 'background',
        textColor: 'red',
        extendedProps: {
          overallData: true,
          textColor: 'red'
        }
      });
      calendarApi.addEvent({
        id: Math.random().toString(),
        title: title+ '123',
        start: selectInfo.startStr,
        end: selectInfo.endStr,
        textColor: 'green',
        extendedProps: {
          overallData: false
        }
      });
    }
  }

  handleEventClick(clickInfo: EventClickArg) {
    console.log(clickInfo)
    if (confirm(`Are you sure you want to delete the event '${clickInfo.event.title}'`)) {
      clickInfo.event.remove();
    }
  }

  handleEvents(events: EventApi[]) {
    console.log(events)
    this.currentEvents = events;
    this.changeDetector.detectChanges();
  }
}
