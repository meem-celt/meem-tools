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
            classNames: 'action-side-pane ' + "calendar-" + extendedProps['key'].toString(),
            extendedProps: Object.assign({ "type": "overallPercentage" }, extendedProps),
        };
    }

    static addEvent(title, start, end, extendedProps = {}): any {
        return {
            id: createEventId(),
            title: title,
            start: start,
            end: end,
            classNames: "calendar-" + extendedProps['key'].toString(),
            extendedProps: Object.assign({ "type": "event" }, extendedProps)
        };
    }


    static processSDMSData(data) {
        let responseData: EventApi[] = [];
        if (data && Array.isArray(data)) {
            data.forEach(el => {
                const keys1 = ["percentage", "start_date", "end_date"]
                const keys2 = ["available", "pitched", "booked"]
                if (keys1.concat(keys2).every(key => Object.keys(el).includes(key))) {
                    responseData.push(this.addDayBackGroundEvent(el["percentage"], new Date(el['start_date']), new Date(el['end_date']), Object.assign(el, {key: 'percentage'})));
                    keys2.forEach(key => {
                        responseData.push(this.addEvent(el[key], new Date(el['start_date']), new Date(el['end_date']), Object.assign(el, {key: key})));
                    })
                }
            });
        }
        return responseData
    }

    static getUTC(value) {
        return value;
        return new Date((typeof value === "string" ? new Date(value) : value).toLocaleString("en-US", {timeZone: 'UTC'}));
    }


    static getSDMSColor(percentage) {
        switch (true) {
            case (percentage < 40):
                return '#19d27e';
            case (percentage < 76):
                return '#ffba00';
            case (percentage < 100):
                return '#fe9700';
            default:
                return "#ff5252";
        }
    }

}
