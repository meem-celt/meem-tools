import { EventApi } from "@fullcalendar/core";
import { eachMonthOfInterval, isSameDay, parseISO } from "date-fns/esm";

let eventGuid = 0;
export function createEventId() {
    return String(eventGuid++);
}

export class CalenderUtility {

    static addEvent(title, start, end, extendedProps = {}): any {
        const key = extendedProps['key'].toString();
        const type = "event";
        return {
            id: createEventId(),
            title: title,
            start: start,
            end: end,
            classNames: "calendar-" + key,
            extendedProps: Object.assign({ "type": type }, extendedProps)
        };
    }


    static processSDMSData(data) {
        let responseData: EventApi[] = [];
        if (data && Array.isArray(data)) {
            data.forEach(el => {
                const keys1 = ["day", "start_date", "end_date"];
                const keys2 = ["overall", "cpm", "cpd"];
                if (keys1.concat(keys2).every(key => Object.keys(el).includes(key))) {
                    keys2.forEach(key => {
                        responseData.push(this.addEvent(el[key], new Date(el['start_date']), new Date(el['end_date']), Object.assign(el, {key: key})));
                    })
                }
            });
        }
        return responseData
    }

    static getCurrentDayTypeFromDate(date, data) {
        let response = data.filter(el => isSameDay(parseISO(el['start_date']), date));
        return response.length > 0 ? response[0].day : null;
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

    static getCurrentMonthInView(event) {
        const months = eachMonthOfInterval({
            start: new Date(event['startStr']),
            end: new Date(event['endStr'])
          })
          if (months.length === 0) {
            return;
          }
          switch (months.length) {
            case 3:
                return months[1];
            default:
                return months[0];
          }
    }

}
