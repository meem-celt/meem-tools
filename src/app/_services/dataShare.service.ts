import {BehaviorSubject} from "rxjs"

export class DataShareService {
    private toggleAdd = new BehaviorSubject<{}>({'isOpened': false, 'activeURL': ''});
    private toggleEditPane = new BehaviorSubject<{}>({'isOpened': false, 'activeURL': ''});
    private toggleEditPencilTopHeader = new BehaviorSubject<boolean>(false);
    private toggleIsPaneClosedable = new BehaviorSubject<boolean>(true);
    private stickyHeaderState = new BehaviorSubject<boolean>(false);
    private stickyHeaderTitle = new BehaviorSubject<string>('');
    private toggleCommentSidePane = new BehaviorSubject<{}>({'isOpened': false, 'id': null});
    private lineItemPane = new BehaviorSubject<{}>({'isOpened': false, 'id': null});
    private datepickerClose = new BehaviorSubject<boolean>(true);
    private reloadDatatable = new BehaviorSubject<boolean>(false);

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

    getCurrentMonthAndYear() {
        const date = new Date();
        const currentYear = date.getFullYear();
        const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"];
        const currentMonth =  monthNames[date.getMonth()];
        return {'currentYear':currentYear,'currentMonth': currentMonth };
    }
}
