import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CalendarOptions, DateSelectArg, EventApi, EventClickArg } from '@fullcalendar/core';
import { format } from 'date-fns/esm';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { CalenderUtility } from '../../../_helper/_utility/calender.utils';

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
  @Input() customButton = {
    mediaPlan: {
      text: 'Media Plan',
      click: this.explore.bind(this)
    }
  };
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
      left: 'prev,today',
      center: 'title',
      right: 'mediaPlan,next'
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
    // dayCellDidMount: this.eventContent.bind(this),
    dayCellContent: this.handleDayRender.bind(this),
    dayHeaderContent: this.headerContent.bind(this)
  };

  constructor(private changeDetector: ChangeDetectorRef) {
      this.self = this;
      document.documentElement.style.setProperty('--fc-bg-event-color', `unset`);
      document.documentElement.style.setProperty('--fc-bg-event-opacity', `unset`);
      this.calendarOptions.customButtons = this.customButton;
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

  headerContent(args) {
    return format(args.date, 'EEEE')
  }

  async handleMonthChange(payload) {
    console.log('handleMonth change has been been');
    console.log(payload.startStr, payload.endStr, payload)
    this.actionEmitter.emit(Object.assign(payload, {"type": "monthLoad", "currentMonth": CalenderUtility.getCurrentMonthInView(payload)}));
  }

  handleDayRender(arg) {
    const dayType = CalenderUtility.getCurrentDayTypeFromDate(arg.date, this.data);
     var button = document.createElement("span");
      button.classList.add("sbh-16");
      button.innerHTML = dayType;

      var number = document.createElement("a");
      number.classList.add("fc-daygrid-day-number");
      number.innerHTML = format(arg.date, 'dd');
      if (arg.view.type === "dayGridMonth") {
        return {
          html: number.outerHTML + button.outerHTML
        };
      }
      return {
        domNodes: []
      };
  }

  handleDateSelect(selectInfo: DateSelectArg) {
    const calendarApi = selectInfo.view.calendar;
    console.log(selectInfo)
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
    this.actionEmitter.emit(Object.assign({"type": "mediaPlan"}));
  }
}
