import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { CalendarOptions, DateSelectArg, EventApi, EventClickArg } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { CalenderUtility } from '../helper/calender.utils';


@Component({
  selector: 'app-calender',
  templateUrl: './calender.component.html',
  styleUrls: ['./calender.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'w-100'
  }
})
export class CalenderComponent implements OnChanges {
  @Output() public actionEmitter = new EventEmitter<any>();
  @Input() initialView = 'dayGridMonth';
  @Input() data = [];
  @Input() view;
  currentEvents: EventApi[] = [];
  self: any;
  CalenderUtility = CalenderUtility;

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
    // eventMouseEnter: this.mouseEnter.bind(this),
    // eventMouseLeave: this.mouseLeave.bind(this),
    datesSet: this.handleMonthChange.bind(this),
    // dayCellDidMount: this.eventContent.bind(this)
  };

  constructor(private changeDetector: ChangeDetectorRef,
    private dataShare: DataShareService,
    private router: Router
    ) {
      this.self = this;
      document.documentElement.style.setProperty('--fc-bg-event-color', `unset`);
      document.documentElement.style.setProperty('--fc-bg-event-opacity', `unset`);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data.currentValue) {
      if (this.view === "sdms") {
        this.currentEvents = CalenderUtility.processSDMSData(this.data);
        this.calendarOptions.events = this.currentEvents;
        this.changeDetector.detectChanges();
      }
    }
  }

  eventContent(args) {}

  async handleMonthChange(payload) {
    console.log('handleMonth change has been been');
    console.log(payload.startStr, payload.endStr)
    this.actionEmitter.emit(Object.assign(payload, {"type": "monthLoad"}));
  }

  handleDateSelect(selectInfo: DateSelectArg) {
    const calendarApi = selectInfo.view.calendar;
    calendarApi.unselect(); // clear date selection
    const initialState = {
      externalData : {
        start_date: CalenderUtility.getUTC(selectInfo.start),
        end_date: CalenderUtility.getUTC(selectInfo.end)
      }
    };
    console.log(initialState)

    this.actionEmitter.emit(Object.assign(initialState, {"type": "dayClick"}));
  }

  handleEventClick(clickInfo: EventClickArg) {
    const initialState = {
      externalData : {
        start_date: CalenderUtility.getUTC(clickInfo.event.start),
        end_date: CalenderUtility.getUTC(clickInfo.event.end)
      }
    };
    console.log(initialState)

    this.actionEmitter.emit(Object.assign(initialState, {"type": "dayClick"}));
    // if (confirm(`Are you sure you want to delete the event '${clickInfo.event.title}'`)) {
    //   clickInfo.event.remove();
    // }
  }

  handleEvents(events: EventApi[]) {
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
    console.log(event, arg.event._context)
  }
}
