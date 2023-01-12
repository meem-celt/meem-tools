let eventGuid = 0;
export function createEventId() {
    return String(eventGuid++);
}

export class CalenderUtility {

    static addDayBackGroundEvent(title, start, end, extendedProps = {}) {
        return {
            id: createEventId(),
            title: title,
            start: start,
            end: end,
            display: 'background',
            extendedProps: Object.assign({ overallData: true }, extendedProps)
        };
    }

    static addEvent(title, start, end, extendedProps = {}) {
        return {
            id: createEventId(),
            title: title,
            start: start,
            end: end,
            extendedProps: Object.assign({ overallData: false }, extendedProps)
        };
    }

}
