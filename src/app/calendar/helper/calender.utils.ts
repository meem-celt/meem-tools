import { EventApi } from "@fullcalendar/core";

let eventGuid = 0;
export function createEventId() {
    return String(eventGuid++);
}

export class CalenderUtility {

    static addDayBackGroundEvent(title, start, end, extendedProps = {}): any {
        return {
            id: createEventId(),
            title: title,
            start: start,
            end: end,
            classNames: 'action-side-pane',
            extendedProps: Object.assign({ "type": "overallPercentage" }, extendedProps),
        };
    }

    static addEvent(title, start, end, extendedProps = {}): any {
        return {
            id: createEventId(),
            title: title,
            start: start,
            end: end,
            extendedProps: Object.assign({ "type": "event" }, extendedProps)
        };
    }

}
