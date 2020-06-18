import { BehaviorSubject } from "rxjs";
import { addMonths, subMonths, format, eachMonthOfInterval, isSameMonth, isSameYear, startOfMonth, endOfMonth } from 'date-fns';

export class DataShareService {
    private toggleAdd = new BehaviorSubject<{}>({ 'isOpened': false, 'activeURL': '' });
    private toggleEditPane = new BehaviorSubject<{}>({ 'isOpened': false, 'activeURL': '' });
    private toggleEditPencilTopHeader = new BehaviorSubject<boolean>(false);
    private toggleIsPaneClosedable = new BehaviorSubject<boolean>(true);
    private stickyHeaderState = new BehaviorSubject<boolean>(false);
    private stickyHeaderTitle = new BehaviorSubject<string>('');
    private toggleCommentSidePane = new BehaviorSubject<{}>({ 'isOpened': false, 'id': null });
    private lineItemPane = new BehaviorSubject<{}>({ 'isOpened': false, 'id': null });
    private datepickerClose = new BehaviorSubject<boolean>(true);
    private reloadDatatable = new BehaviorSubject<boolean>(false);
    private globalSearchToggle = new BehaviorSubject<boolean>(true);

    toggleAddState(state) {
        this.toggleAdd.next(state);
    }

    getToggleAddState() {
        return this.toggleAdd.asObservable();
    }
    toggleEditPaneState(state) {
        this.toggleEditPane.next(state);
    }
    getToggleEditPaneState() {
        return this.toggleEditPane.asObservable();
    }
    toggleEditPencilTopHeaderState(state) {
        this.toggleEditPencilTopHeader.next(state);
    }

    getToggleEditPencilTopHeaderState() {
        return this.toggleEditPencilTopHeader.asObservable();
    }

    toggleIsDirectiveClose(state) {
        this.toggleIsPaneClosedable.next(state);
    }

    getToggleIsDirectiveClose() {
        return this.toggleIsPaneClosedable.asObservable();
    }

    toggleCommentPane(state) {
        this.toggleCommentSidePane.next(state);
    }

    gettoggleCommentPane() {
        return this.toggleCommentSidePane.asObservable();
    }

    toggleLineItemPane(state) {
        this.lineItemPane.next(state);
    }

    getLineItemPane() {
        return this.lineItemPane.asObservable();
    }

    toggleCloseDatePicker(state) {
        this.datepickerClose.next(state);
    }

    getToggleCloseDatePicker() {
        return this.datepickerClose.asObservable();
    }

    toggleSticky(state) {
        this.stickyHeaderState.next(state);
    }

    getToggleSticky() {
        return this.stickyHeaderState.asObservable();
    }

    setStickyHeaderTitle(title) {
        this.stickyHeaderTitle.next(title);
    }

    getStickyHeaderTitle() {
        return this.stickyHeaderTitle.asObservable();
    }

    toggleReloadDatatable(state) {
        this.reloadDatatable.next(state);
    }

    getToggleReloadDatatable() {
        return this.reloadDatatable.asObservable();
    }

    toggleGlobalSearch(state) {
        this.globalSearchToggle.next(state);
    }

    getToggleGlobalSearch() {
        return this.globalSearchToggle.asObservable();
    }

    getCurrentMonthAndYear() {
        const date = new Date();
        const currentYear = date.getFullYear();
        const monthNames = ["January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"];
        const currentMonth = monthNames[date.getMonth()];
        return { 'currentYear': currentYear, 'currentMonth': currentMonth };
    }

    getRandomColor() {
        let colors = ['#FF5252', '#FF9800', '#FCD740', '#19D27E', '#37DEFC', '#7B40FF', '#FC4DC5'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    setCampaignDataState(campainData) {
        let count = 0
        if (campainData && campainData.length > 0) {
            for (let i = 0; i < campainData.length; i++) {
                if (campainData[i].object_state && campainData[i].object_state.length > 0) {
                    if (campainData[i].object_state.includes("Paused")) {
                        count += 1;
                        campainData[i].state = "Paused";
                    }
                    if (campainData[i].object_state.includes("Completed")) {
                        count += 1;
                        campainData[i].state = "Completed";
                    }
                    if (campainData[i].object_state.includes("Live")) {
                        count += 1;
                        campainData[i].state = "Live";
                    }
                } else {
                    count += 1;
                }
            }
        }
        return { 'data': campainData, 'totalCount': count };
    }

    getBackGroundColor(state) {
        if (state == "Paused") {
            return "#e4e7ff";
        }
        else if (state == "Live") {
            return "#ddfaed";
        }
        else if (state == "Completed") {
            return "#eeeff5";
        }
    }

    getTextColor(state) {
        if (state == "Paused") {
            return "#051bc8";
        }
        else if (state == "Live") {
            return "#00a359";
        }
        else if (state == "Completed") {
            return "#636681";
        }
    }

    getDateRangeForActiveLeads(month) {
        const start_date = subMonths(new Date(month), 7);
        const end_date = month;
        return {
            "start_date": format(endOfMonth(start_date), 'yyyy-MM-dd'),
            "end_date": format(startOfMonth(end_date), 'yyyy-MM-dd')
        }
    }
<<<<<<< HEAD
<<<<<<< HEAD

    getRevenueData(data, btwDate) {
        let temp = []
        const monthsBtw = eachMonthOfInterval({ 'start': new Date(btwDate['start_date']), 'end': new Date(btwDate['end_date']) });
        for (let index in monthsBtw) {
            const val = data.findIndex(el => {
                return isSameMonth(new Date(monthsBtw[index]), new Date(el.monthly)) && isSameYear(new Date(monthsBtw[index]), new Date(el.monthly))
            });
            const element = val !== -1 ? data[val] : null;
            const date = new Date(monthsBtw[index]);
<<<<<<< HEAD
            if(element) {
                element.label = format(date, "MMM '''").concat(format(date, 'yy'));
                temp.push(element);
=======
            if(element){
              element.label = format(date, "MMM '''").concat(format(date, 'yy'));
              temp.push(element);
>>>>>>> [VE-4011]-display graph even if data is null
            }
        }
        return temp.reverse();
    }
=======
>>>>>>> [VE-4011]-added code for passing  dateRange on click of  graph icons
=======
>>>>>>> 636a8e0ad9cf28aaf99b895c815e8f0ae2986526
}    
